const ASTRO_WS = 'wss://astro.streamelements.com/';
const API_ME = 'https://api.streamelements.com/kappa/v2/me';
const DASHBOARD_URL = 'https://streamelements.com/dashboard/account/channels';

GenerateConfig([
  {
    key: 'jwt_token',
    type: 'text',
    default: '',
    editor: {
      label: { en: 'JWT Token', ru: 'JWT Токен', uk: 'JWT Токен' },
      description: {
        en: 'Paste your JWT token from StreamElements dashboard (click "Get Token" button below)',
        ru: 'Вставьте JWT токен из панели StreamElements (нажмите кнопку "Получить токен" ниже)',
        uk: 'Вставте JWT токен з панелі StreamElements (натисніть кнопку "Отримати токен" нижче)',
      },
      required: true,
      validation: {
        pattern: '^[A-Za-z0-9_-]+\\.[A-Za-z0-9_-]+\\.[A-Za-z0-9_-]+$',
      },
    },
  },
  [
    {
      key: 'open_dashboard',
      type: 'button',
      event: 'onOpenDashboard',
      editor: {
        label: { en: 'Get Token', ru: 'Получить токен', uk: 'Отримати токен' },
      },
    },
  ],
  {
    key: 'channel_id',
    type: 'text',
    default: '',
    editor: {
      label: { en: 'Channel ID', ru: 'ID канала', uk: 'ID каналу' },
      description: {
        en: 'Auto-filled from API. Leave empty to auto-detect.',
        ru: 'Заполняется автоматически. Оставьте пустым для авто-определения.',
        uk: 'Заповнюється автоматично. Залиште порожнім для авто-визначення.',
      },
    },
  },
  {
    key: 'reconnect',
    type: 'button',
    event: 'onReconnect',
    editor: {
      label: {
        en: 'Reconnect',
        ru: 'Переподключиться',
        uk: 'Перепідключитися',
      },
    },
  },
]);

events.On('onOpenDashboard', () => {
  api.openUrl(DASHBOARD_URL);
});

events.On('onReconnect', () => {
  cleanup();
  connect();
});

events.On('onParamsUpdated', () => {
  cleanup();
  connect();
});

let ws: ReturnType<
  Awaited<ReturnType<typeof network.websocket.connect>>['On']
> extends never
  ? never
  : any;
let reconnectTimer: ReturnType<typeof setTimeout> | null = null;

function cleanup() {
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }
  if (ws) {
    ws.Destroy();
    ws = null;
  }
}

async function connect() {
  const params = await api.config.getParams<{
    jwt_token?: string;
    channel_id?: string;
  }>();
  const token = params.jwt_token;
  let channelId = params.channel_id;

  if (!token) {
    status.Update({
      current: 'offline',
      message: {
        en: 'Not authorized. Enter the JWT token in the addon settings',
        ru: 'Не авторизован. Укажите JWT токен в настройках аддона',
        uk: 'Не авторизовано. Вкажіть JWT токен у налаштуваннях аддона',
      },
    });
    return;
  }

  status.Update({
    current: 'connecting',
    message: {
      en: 'Connecting...',
      ru: 'Подключение...',
      uk: 'Підключення...',
    },
  });

  if (!channelId) {
    try {
      const body = await network.request.get(API_ME, {
        Authorization: `Bearer ${token}`,
      });
      const me = JSON.parse(body);
      if (me._id) {
        channelId = me._id;
        await api.config.updateParams({ ...params, channel_id: channelId });
      }
    } catch {
      status.Update({
        current: 'error',
        message: {
          en: 'Could not get the channel ID. Check the JWT token in the addon settings',
          ru: 'Не удалось получить ID канала. Проверьте JWT токен в настройках аддона',
          uk: 'Не вдалося отримати ID каналу. Перевірте JWT токен у налаштуваннях аддона',
        },
      });
      scheduleReconnect();
      return;
    }
  }

  try {
    ws = await network.websocket.connect(ASTRO_WS);
  } catch {
    status.Update({
      current: 'error',
      message: {
        en: 'Could not connect to StreamElements. Check your network; retrying automatically',
        ru: 'Не удалось подключиться к StreamElements. Проверьте сеть; повторим автоматически',
        uk: 'Не вдалося підключитися до StreamElements. Перевірте мережу; повторимо автоматично',
      },
    });
    scheduleReconnect();
    return;
  }

  ws.On('open', () => {
    const topics = ['channel.tips', 'channel.activities'];
    for (const topic of topics) {
      ws.Send({
        type: 'subscribe',
        nonce: random.id(),
        data: {
          topic,
          room: channelId,
          token,
          token_type: 'jwt',
        },
      });
    }
  });

  ws.On('message', (rawData: string) => {
    try {
      const msg = JSON.parse(rawData);

      if (msg.type === 'response') {
        const message = (msg.data?.message || '').toLowerCase();
        const topic = msg.data?.topic || '';
        console.log(`Subscribe response [${topic}]:`, message);
        if (
          message.includes('successfully subscribed') ||
          message.includes('already subscribed')
        ) {
          status.Update({
            current: 'online',
            message: { en: 'Connected', ru: 'Подключено', uk: 'Підключено' },
          });
        } else if (msg.data?.error) {
          console.error('Subscribe error:', msg.data);
          status.Update({
            current: 'error',
            message: {
              en: 'StreamElements rejected the JWT token. Check it in the addon settings',
              ru: 'StreamElements отклонил JWT токен. Проверьте его в настройках аддона',
              uk: 'StreamElements відхилив JWT токен. Перевірте його в налаштуваннях аддона',
            },
          });
        }
        return;
      }

      if (msg.type === 'message' && msg.data) {
        console.log(
          'Event received:',
          msg.topic,
          JSON.stringify(msg.data).slice(0, 200)
        );
        if (msg.topic === 'channel.tips') {
          handleDonation(msg.data);
        } else if (
          msg.topic === 'channel.activities' &&
          msg.data?.type === 'tip'
        ) {
          handleActivityTip(msg.data);
        }
      }
    } catch {
      // ignore parse errors
    }
  });

  ws.On('close', () => {
    ws = null;
    status.Update({
      current: 'offline',
      message: {
        en: 'Connection closed. Reconnecting',
        ru: 'Соединение закрыто. Переподключение',
        uk: "З'єднання закрито. Перепідключення",
      },
    });
    scheduleReconnect();
  });

  ws.On('error', () => {
    status.Update({
      current: 'error',
      message: {
        en: 'Connection error. Check your network; reconnecting',
        ru: 'Ошибка соединения. Проверьте сеть; переподключение',
        uk: "Помилка з'єднання. Перевірте мережу; перепідключення",
      },
    });
  });
}

function scheduleReconnect() {
  if (reconnectTimer) clearTimeout(reconnectTimer);
  reconnectTimer = setTimeout(connect, 5000);
}

function getUserId(username: string): string {
  return `se_${(username || 'anon').toLowerCase()}`;
}

async function pushDonation(
  id: string,
  username: string,
  amount: number,
  currency: string,
  message: string
) {
  try {
    const userId = getUserId(username);

    await dashboard.upsertUser({
      id: userId,
      name: username,
      platform: 'streamelements',
      avatar: '',
    });

    await dashboard.addRecord(
      {
        id,
        type: 'donation',
        amount: [amount, currency],
        platform: 'streamelements',
        message: message || undefined,
        from: userId,
      },
      {
        id: userId,
        name: username,
        platform: 'streamelements',
        avatar: '',
      },
      {
        trigger: {
          type: 'donation',
          key: currency,
          value: amount,
        },
      }
    );

    console.log(`Donation pushed: ${username} ${amount} ${currency}`);
  } catch (err) {
    console.error('Failed to push donation:', err);
  }
}

async function handleDonation(data: {
  _id?: string;
  donation?: {
    user?: { username?: string };
    amount?: number;
    currency?: string;
    message?: string;
  };
}) {
  const donation = data.donation;
  if (!donation) {
    console.log('handleDonation: no donation field in data');
    return;
  }

  const amount = donation.amount;
  if (amount == null) {
    console.log('handleDonation: no amount');
    return;
  }

  pushDonation(
    data._id || random.id(),
    donation.user?.username || 'Anonymous',
    amount,
    donation.currency || 'USD',
    donation.message || ''
  );
}

async function handleActivityTip(data: {
  _id?: string;
  data?: {
    username?: string;
    displayName?: string;
    amount?: number;
    currency?: string;
    message?: string;
  };
}) {
  const inner = data.data;
  if (!inner) return;

  const amount = inner.amount;
  if (amount == null) return;

  pushDonation(
    data._id || random.id(),
    inner.displayName || inner.username || 'Anonymous',
    amount,
    inner.currency || 'USD',
    inner.message || ''
  );
}

(async () => {
  await dashboard.registerPlatform({
    id: 'streamelements',
    name: { en: 'StreamElements', ru: 'StreamElements', uk: 'StreamElements' },
  });

  await dashboard.registerTriggers([
    {
      type: 'donation',
      label: { en: 'Donation', ru: 'Донат', uk: 'Донат' },
      valueType: 'number',
      keyOptions: [
        { value: 'USD', label: { en: 'USD' } },
        { value: 'EUR', label: { en: 'EUR' } },
        { value: 'RUB', label: { en: 'RUB' } },
        { value: 'UAH', label: { en: 'UAH' } },
        { value: 'GBP', label: { en: 'GBP' } },
        { value: 'CAD', label: { en: 'CAD' } },
        { value: 'AUD', label: { en: 'AUD' } },
        { value: 'BRL', label: { en: 'BRL' } },
        { value: 'PLN', label: { en: 'PLN' } },
        { value: 'KZT', label: { en: 'KZT' } },
      ],
      keyLabel: { en: 'Currency', ru: 'Валюта', uk: 'Валюта' },
      valueHint: {
        en: 'Donation amount',
        ru: 'Сумма доната',
        uk: 'Сума донату',
      },
      valueMatch: 'minimum',
    },
  ]);

  connect();
})();
