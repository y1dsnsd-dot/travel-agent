import { useState } from 'react';

const CITIES = [
  // 主要都市
  '東京',
  '大阪',
  '名古屋',
  '札幌',
  '福岡',
  '仙台',
  '広島',
  '岡山',
  '京都',
  '神戸',
  '金沢',
  '熊本',
  '長崎',
  '鹿児島',
  '那覇',
  '新潟',
  // 北海道
  '旭川',
  '稚内',
  '釧路',
  '帯広',
  '函館',
  '中標津',
  '紋別',
  '利尻',
  '礼文',
  // 東北
  '青森',
  '三沢',
  '秋田',
  '山形',
  '福島',
  // 関東・甲信越
  '茨城',
  '松本',
  // 北陸・中部
  '富山',
  '小松',
  '能登',
  '静岡',
  // 近畿・中国・四国
  '但馬',
  '鳥取',
  '出雲',
  '岩国',
  '山口宇部',
  '隠岐',
  '高松',
  '徳島',
  '高知',
  '松山',
  // 九州
  '北九州',
  '佐賀',
  '大分',
  '宮崎',
  '種子島',
  '屋久島',
  // 奄美・沖縄離島
  '奄美大島',
  '喜界島',
  '徳之島',
  '沖永良部',
  '与論島',
  '石垣',
  '宮古島',
  '久米島',
  '南大東',
  '北大東',
  '与那国',
];

const HOURS = Array.from(
  { length: 24 },
  (_, i) => `${String(i).padStart(2, '0')}:00`
);

const inputStyle = {
  background: '#0f172a',
  border: '1px solid #1e3a5f',
  borderRadius: 8,
  color: '#f1f5f9',
  fontSize: 14,
  padding: '12px 14px',
  outline: 'none',
  fontFamily: 'serif',
  colorScheme: 'dark',
  width: '100%',
  boxSizing: 'border-box',
};

const selectStyle = (hasValue) => ({
  ...inputStyle,
  color: hasValue ? '#f1f5f9' : '#475569',
  appearance: 'none',
  cursor: 'pointer',
});

const labelStyle = {
  fontSize: 11,
  fontWeight: 700,
  letterSpacing: '0.1em',
  color: '#94a3b8',
  textTransform: 'uppercase',
};

function Spinner() {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 16,
        padding: '40px 0',
      }}
    >
      <div
        style={{
          width: 48,
          height: 48,
          border: '3px solid #e2e8f0',
          borderTop: '3px solid #1a365d',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite',
        }}
      />
      <p style={{ color: '#64748b', fontSize: 14, fontFamily: 'serif' }}>
        ルートを検索中...
      </p>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

function SelectField({ label, value, onChange, options, placeholder }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <label style={labelStyle}>{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={selectStyle(value)}
      >
        <option value="">{placeholder}</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </div>
  );
}

function DateTimeField({ label, date, time, onDateChange, onTimeChange }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <label style={labelStyle}>{label}</label>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <input
          type="date"
          value={date}
          onChange={(e) => onDateChange(e.target.value)}
          style={inputStyle}
        />
        <select
          value={time}
          onChange={(e) => onTimeChange(e.target.value)}
          style={selectStyle(time)}
        >
          <option value="">時刻</option>
          {HOURS.map((h) => (
            <option key={h} value={h}>
              {h}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

export default function TravelAgent() {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [departDate, setDepartDate] = useState('');
  const [departTime, setDepartTime] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [returnTime, setReturnTime] = useState('');
  const [purpose, setPurpose] = useState('');
  const [hasStay, setHasStay] = useState(false);
  const [stayNights, setStayNights] = useState(1);
  const [waypoints, setWaypoints] = useState([]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const canSearch = from && to && departDate && departTime;

  function addWaypoint() {
    setWaypoints([...waypoints, { city: '', date: '', time: '' }]);
  }

  function updateWaypoint(i, field, val) {
    const updated = [...waypoints];
    updated[i] = { ...updated[i], [field]: val };
    setWaypoints(updated);
  }

  function removeWaypoint(i) {
    setWaypoints(waypoints.filter((_, idx) => idx !== i));
  }

  async function handleSearch() {
    if (!canSearch) return;
    setLoading(true);
    setResult(null);
    setError('');

    const waypointText =
      waypoints.length > 0
        ? waypoints
            .map(
              (w, i) =>
                `経由地${i + 1}：${w.city || '未定'}（${w.date || '日付未定'} ${
                  w.time || ''
                }）`
            )
            .join('\n')
        : 'なし';

    const prompt = `あなたは出張専門のトラベルエージェントです。以下の条件で各区間の最適な移動手段を提案してください。

【条件】
出発地：${from}
経由地：
${waypointText}
最終目的地：${to}
出発日時：${departDate} ${departTime}
${returnDate ? `帰路：${returnDate} ${returnTime || ''}` : '帰路：未定'}
宿泊：${hasStay ? `あり（${stayNights}泊）` : 'なし'}
${purpose ? `出張目的：${purpose}` : ''}

【回答形式】
以下のJSON形式のみで回答してください。マークダウンや前置き文は不要です。
{
  "segments": [
    {
      "from": "出発地",
      "to": "目的地",
      "method": "移動手段",
      "duration": "所要時間",
      "cost": "概算費用",
      "departure": "推奨出発時刻",
      "arrival": "到着予定時刻",
      "note": "一言メモ"
    }
  ],
  "total": {
    "duration": "総移動時間",
    "cost": "総概算費用"
  },
  "tips": ["出張に役立つアドバイス（最大3つ）"],
  "booking": {
    "url_shinkansen": "https://www.jreast.co.jp/",
    "url_flight": "https://www.ana.co.jp/",
    "url_jal": "https://www.jal.co.jp/",
    "url_bus": "https://www.bushikaku.net/",
    "url_hotel_rakuten": "https://travel.rakuten.co.jp/",
    "url_hotel_jalan": "https://www.jalan.net/",
    "url_hotel_booking": "https://www.booking.com/index.ja.html"
  }
}`;

    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1500,
          messages: [{ role: 'user', content: prompt }],
        }),
      });
      const data = await res.json();
      const text = data.content?.map((b) => b.text || '').join('') || '';
      const clean = text.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(clean);
      setResult(parsed);
    } catch (e) {
      setError('ルートの取得に失敗しました。もう一度試してください。');
    } finally {
      setLoading(false);
    }
  }

  const card = (border = '#1e3a5f', bg = 'rgba(15, 23, 42, 0.8)') => ({
    background: bg,
    border: `1px solid ${border}`,
    borderRadius: 16,
    padding: 20,
  });

  const sectionLabel = (color = '#94a3b8') => ({
    fontSize: 11,
    color,
    letterSpacing: '0.15em',
    textTransform: 'uppercase',
    marginBottom: 14,
  });

  return (
    <div
      style={{
        minHeight: '100vh',
        background:
          'linear-gradient(135deg, #020c1b 0%, #0d1f3c 50%, #071428 100%)',
        fontFamily: "'Georgia', serif",
        padding: '24px 16px',
        color: '#f1f5f9',
      }}
    >
      <div style={{ maxWidth: 560, margin: '0 auto' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div style={{ fontSize: 32, marginBottom: 8 }}>✈</div>
          <h1
            style={{
              fontSize: 26,
              fontWeight: 400,
              letterSpacing: '0.05em',
              color: '#e2e8f0',
              margin: 0,
              marginBottom: 4,
            }}
          >
            出張エージェント
          </h1>
          <p style={{ color: '#64748b', fontSize: 13, margin: 0 }}>
            AIが最適なルートを提案します
          </p>
        </div>

        {/* Form Card */}
        <div
          style={{ ...card(), marginBottom: 20, backdropFilter: 'blur(10px)' }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {/* 出発・目的地 */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 12,
              }}
            >
              <SelectField
                label="出発地"
                value={from}
                onChange={setFrom}
                options={CITIES}
                placeholder="選択してください"
              />
              <SelectField
                label="最終目的地"
                value={to}
                onChange={setTo}
                options={CITIES.filter((c) => c !== from)}
                placeholder="選択してください"
              />
            </div>

            {/* 出発日時 */}
            <DateTimeField
              label="出発日時"
              date={departDate}
              time={departTime}
              onDateChange={setDepartDate}
              onTimeChange={setDepartTime}
            />

            {/* 経由地 */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <label style={labelStyle}>経由地（任意）</label>
                <button
                  onClick={addWaypoint}
                  style={{
                    background: '#1e3a5f',
                    border: '1px solid #2563eb',
                    borderRadius: 6,
                    color: '#93c5fd',
                    fontSize: 12,
                    padding: '4px 10px',
                    cursor: 'pointer',
                    fontFamily: 'serif',
                  }}
                >
                  ＋ 経由地を追加
                </button>
              </div>
              {waypoints.map((wp, i) => (
                <div
                  key={i}
                  style={{
                    background: '#0a1628',
                    borderRadius: 10,
                    padding: 12,
                    border: '1px solid #1e3a5f',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: 8,
                    }}
                  >
                    <span style={{ fontSize: 12, color: '#60a5fa' }}>
                      経由地 {i + 1}
                    </span>
                    <button
                      onClick={() => removeWaypoint(i)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#475569',
                        fontSize: 16,
                        cursor: 'pointer',
                        padding: 0,
                      }}
                    >
                      ✕
                    </button>
                  </div>
                  <div
                    style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
                  >
                    <select
                      value={wp.city}
                      onChange={(e) =>
                        updateWaypoint(i, 'city', e.target.value)
                      }
                      style={selectStyle(wp.city)}
                    >
                      <option value="">都市を選択</option>
                      {CITIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: 8,
                      }}
                    >
                      <input
                        type="date"
                        value={wp.date}
                        onChange={(e) =>
                          updateWaypoint(i, 'date', e.target.value)
                        }
                        style={inputStyle}
                      />
                      <select
                        value={wp.time}
                        onChange={(e) =>
                          updateWaypoint(i, 'time', e.target.value)
                        }
                        style={selectStyle(wp.time)}
                      >
                        <option value="">時刻</option>
                        {HOURS.map((h) => (
                          <option key={h} value={h}>
                            {h}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* 帰路 */}
            <DateTimeField
              label="帰路（任意）"
              date={returnDate}
              time={returnTime}
              onDateChange={setReturnDate}
              onTimeChange={setReturnTime}
            />

            {/* 宿泊 */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <label style={labelStyle}>宿泊</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    cursor: 'pointer',
                    fontSize: 14,
                    color: '#cbd5e1',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={hasStay}
                    onChange={(e) => setHasStay(e.target.checked)}
                    style={{ width: 16, height: 16, accentColor: '#2563eb' }}
                  />
                  宿泊あり
                </label>
                {hasStay && (
                  <select
                    value={stayNights}
                    onChange={(e) => setStayNights(Number(e.target.value))}
                    style={{
                      ...selectStyle(true),
                      width: 'auto',
                      padding: '8px 12px',
                    }}
                  >
                    {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                      <option key={n} value={n}>
                        {n}泊
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>

            {/* 出張目的 */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label style={labelStyle}>出張目的（任意）</label>
              <input
                type="text"
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                placeholder="例：投資先との打ち合わせ"
                style={inputStyle}
              />
            </div>

            {/* 検索ボタン */}
            <button
              onClick={handleSearch}
              disabled={!canSearch || loading}
              style={{
                background: canSearch
                  ? 'linear-gradient(135deg, #1a4a8a, #2563eb)'
                  : '#1e293b',
                border: 'none',
                borderRadius: 10,
                color: canSearch ? '#fff' : '#475569',
                fontSize: 15,
                fontWeight: 600,
                padding: '14px',
                cursor: canSearch ? 'pointer' : 'not-allowed',
                letterSpacing: '0.05em',
                fontFamily: 'serif',
              }}
            >
              {loading ? '検索中...' : 'ルートを検索'}
            </button>
          </div>
        </div>

        {loading && <Spinner />}

        {error && (
          <div
            style={{
              background: 'rgba(127,29,29,0.3)',
              border: '1px solid #7f1d1d',
              borderRadius: 12,
              padding: 16,
              color: '#fca5a5',
              fontSize: 14,
              textAlign: 'center',
            }}
          >
            {error}
          </div>
        )}

        {result && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* 区間ルート */}
            {result.segments?.length > 0 && (
              <div style={{ ...card('#2563eb', 'rgba(15,23,42,0.9)') }}>
                <div style={sectionLabel('#60a5fa')}>
                  ★ 推奨ルート（区間別）
                </div>
                {result.segments.map((seg, i) => (
                  <div
                    key={i}
                    style={{
                      borderBottom:
                        i < result.segments.length - 1
                          ? '1px solid #1e3a5f'
                          : 'none',
                      paddingBottom: i < result.segments.length - 1 ? 16 : 0,
                      marginBottom: i < result.segments.length - 1 ? 16 : 0,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        marginBottom: 6,
                      }}
                    >
                      <span style={{ fontSize: 13, color: '#94a3b8' }}>
                        {seg.from}
                      </span>
                      <span style={{ color: '#2563eb', fontSize: 16 }}>→</span>
                      <span style={{ fontSize: 13, color: '#94a3b8' }}>
                        {seg.to}
                      </span>
                    </div>
                    <div style={{ fontSize: 18, marginBottom: 4 }}>
                      {seg.method}
                    </div>
                    <div style={{ display: 'flex', gap: 16, marginBottom: 4 }}>
                      <span style={{ color: '#94a3b8', fontSize: 13 }}>
                        ⏱ {seg.duration}
                      </span>
                      <span style={{ color: '#94a3b8', fontSize: 13 }}>
                        💴 {seg.cost}
                      </span>
                    </div>
                    {seg.departure && (
                      <div
                        style={{
                          color: '#64748b',
                          fontSize: 12,
                          marginBottom: 4,
                        }}
                      >
                        {seg.departure} 発 → {seg.arrival} 着
                      </div>
                    )}
                    {seg.note && (
                      <div style={{ color: '#cbd5e1', fontSize: 13 }}>
                        {seg.note}
                      </div>
                    )}
                  </div>
                ))}
                {result.total && (
                  <div
                    style={{
                      marginTop: 16,
                      paddingTop: 12,
                      borderTop: '1px solid #2563eb',
                      display: 'flex',
                      gap: 20,
                      flexWrap: 'wrap',
                    }}
                  >
                    <span style={{ color: '#60a5fa', fontSize: 13 }}>
                      総移動時間：{result.total.duration}
                    </span>
                    <span style={{ color: '#60a5fa', fontSize: 13 }}>
                      総費用目安：{result.total.cost}
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Tips */}
            {result.tips?.length > 0 && (
              <div style={card()}>
                <div style={sectionLabel()}>出張アドバイス</div>
                {result.tips.map((tip, i) => (
                  <div
                    key={i}
                    style={{
                      display: 'flex',
                      gap: 10,
                      marginBottom: 8,
                      color: '#cbd5e1',
                      fontSize: 14,
                    }}
                  >
                    <span style={{ color: '#2563eb' }}>›</span>
                    <span>{tip}</span>
                  </div>
                ))}
              </div>
            )}

            {/* 交通予約 */}
            <div style={card()}>
              <div style={sectionLabel()}>交通予約</div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {[
                  { label: 'JR東日本', url: result.booking?.url_shinkansen },
                  { label: 'ANA', url: result.booking?.url_flight },
                  { label: 'JAL', url: result.booking?.url_jal },
                  { label: '高速バス', url: result.booking?.url_bus },
                ].map(({ label, url }) => (
                  <a
                    key={label}
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      background: '#1e3a5f',
                      border: '1px solid #2563eb',
                      borderRadius: 8,
                      color: '#93c5fd',
                      fontSize: 13,
                      padding: '8px 14px',
                      textDecoration: 'none',
                    }}
                  >
                    {label} →
                  </a>
                ))}
              </div>
            </div>

            {/* ホテル予約 */}
            {hasStay && (
              <div style={card('#065f46', 'rgba(6,78,59,0.2)')}>
                <div style={sectionLabel('#34d399')}>
                  🏨 ホテル予約（{stayNights}泊）
                </div>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  {[
                    {
                      label: '楽天トラベル',
                      url: result.booking?.url_hotel_rakuten,
                    },
                    { label: 'じゃらん', url: result.booking?.url_hotel_jalan },
                    {
                      label: 'Booking.com',
                      url: result.booking?.url_hotel_booking,
                    },
                  ].map(({ label, url }) => (
                    <a
                      key={label}
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        background: '#064e3b',
                        border: '1px solid #065f46',
                        borderRadius: 8,
                        color: '#6ee7b7',
                        fontSize: 13,
                        padding: '8px 14px',
                        textDecoration: 'none',
                      }}
                    >
                      {label} →
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
