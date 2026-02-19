import '../styles/about.css';
import { useState, useEffect, useMemo } from 'react';
import { statsService, achievementService } from '../services/api';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, LabelList } from 'recharts';
import { useTheme } from '../hooks/useTheme.jsx';

const COLORS = ['#16a34a', '#15803d', '#22c55e', '#4ade80', '#86efac', '#bbf7d0'];

function About() {
  const { isDarkMode } = useTheme();
  const [stats, setStats] = useState({
    totalRecords: 0,
    totalStudents: 0,
    totalFaculties: 0,
    years: []
  });
  const [chartData, setChartData] = useState({
    categories: [],
    faculties: [],
    yearly: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const overviewResponse = await statsService.getStats(new Date().getFullYear());
        const overview = overviewResponse.data || {};

        const recordsResponse = await achievementService.getAll({ page: 1, limit: 200 });
        const records = recordsResponse.data?.records || recordsResponse.data || [];
        const recordsArray = Array.isArray(records) ? records : [];
        
        const years = Array.from(
          new Set(
            recordsArray
              .map(r => r.year || ((r.event_date || r.eventDate) ? new Date(r.event_date || r.eventDate).getFullYear() : null))
              .filter(Boolean)
          )
        ).sort((a, b) => a - b);

        const categoriesCount = {};
        const facultiesCount = {};
        const yearlyCount = {};
        
        recordsArray.forEach(r => {
          const cat = r.category || 'Інше';
          categoriesCount[cat] = (categoriesCount[cat] || 0) + 1;
          
          const fac = r.faculty || 'Невідомо';
          facultiesCount[fac] = (facultiesCount[fac] || 0) + 1;
          
          const year = r.year || new Date(r.event_date || r.eventDate || Date.now()).getFullYear();
          yearlyCount[year] = (yearlyCount[year] || 0) + 1;
        });

        const categoriesData = Object.entries(categoriesCount).map(([name, value]) => ({ name, value }));
        const facultiesData = Object.entries(facultiesCount).map(([name, value]) => ({ name, value }));
        const yearlyData = Object.entries(yearlyCount).map(([year, count]) => ({ year: parseInt(year), count })).sort((a, b) => a.year - b.year);

        setChartData({
          categories: categoriesData,
          faculties: facultiesData,
          yearly: yearlyData
        });

        setStats({
          totalRecords: overview.totalRecords || 0,
          totalStudents: overview.totalStudents || 0,
          totalFaculties: overview.totalFaculties || 0,
          years
        });
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  // Force Recharts to recalc sizes after mount/navigation to avoid misalignment
  useEffect(() => {
    if (!loading) {
      const fire = () => window.dispatchEvent(new Event('resize'));
      const t1 = setTimeout(fire, 50);
      const t2 = setTimeout(fire, 250);
      return () => { clearTimeout(t1); clearTimeout(t2); };
    }
  }, [loading]);

  const formatYears = () => {
    if (stats.years.length === 0) return '2026-2027';
    const sortedYears = [...stats.years].sort((a, b) => b - a);
    return sortedYears.length > 1 
      ? `${sortedYears[sortedYears.length - 1]}-${sortedYears[0]}`
      : `${sortedYears[0]}`;
  };

  const facultiesLayout = useMemo(() => {
    const faculties = Array.isArray(chartData.faculties) ? chartData.faculties : [];
    const count = faculties.length;
    const longest = faculties.reduce((max, f) => Math.max(max, (f?.name || '').length), 0);
    const barHeight = 42;
    const minHeight = 220;
    const maxHeight = 560;
    const height = Math.min(maxHeight, Math.max(minHeight, count * barHeight));
    const yAxisWidth = Math.min(220, Math.max(90, Math.floor(longest * 9)));
    return { height, yAxisWidth };
  }, [chartData.faculties]);

  const gridStroke = isDarkMode ? '#334155' : '#e5e7eb';
  const axisTickColor = isDarkMode ? '#cbd5e1' : '#334155';
  const barColor = '#16a34a';
  
  const renderPieLegend = (props) => {
    const payload = props?.payload || [];
    return (
      <ul className="pie-legend">
        {payload.map((entry, idx) => (
          <li key={idx} className="pie-legend-item">
            <span className="pie-legend-swatch" style={{ backgroundColor: entry.color }} />
            <span className="pie-legend-label" style={{ color: axisTickColor }}>{entry.value}</span>
          </li>
        ))}
      </ul>
    );
  };

  return (
    <div className="about">
      <section className="about-hero">
        <h1>🎓 Про Університет</h1>
        <p>Більш детальна інформація про заклад та проект</p>
      </section>

      <div className="about-container">
        <section className="about-section">
          <h2>Про Цифрову Книгу Рекордів</h2>
          <p>
            Платформа була створена для збереження та популяризації спортивних досягнень, 
            академічних олімпіад, перемог у конкурсах та інших визначних результатів 
            студентів і викладачів університету.
          </p>
          <p>
            Проект дозволяє створити єдиний цифровий архів нагород, який буде доступний 
            студентам, преподавачам та адміністрації.
          </p>
        </section>

        <section className="about-section">
          <h2>Чому це важливо?</h2>
          <ul>
            <li>📚 <strong>Архівування:</strong> Збереження історії досягнень університету</li>
            <li>🏆 <strong>Мотивація:</strong> Визнання заслуг студентів та викладачів</li>
            <li>📊 <strong>Статистика:</strong> Аналіз успіхів по факультетам та роками</li>
            <li>🌐 <strong>Доступність:</strong> Легкий доступ через веб-платформу</li>
            <li>📱 <strong>Сучасність:</strong> QR-коди та цифрові сертифікати</li>
          </ul>
        </section>

        <section className="about-section">
          <h2>Категорії досягнень</h2>
          <div className="categories-list">
            <div className="category-item">
              <span className="icon">🏆</span>
              <div>
                <h3>Спортивні досягнення</h3>
                <p>Чемпіонати, турніри, спортивні рекорди</p>
              </div>
            </div>
            <div className="category-item">
              <span className="icon">🎓</span>
              <div>
                <h3>Академічні олімпіади</h3>
                <p>Конкурси знань, наукові роботи та дослідження</p>
              </div>
            </div>
            <div className="category-item">
              <span className="icon">💻</span>
              <div>
                <h3>Хакатони та ІТ-конкурси</h3>
                <p>Технологічні змагання і розробки</p>
              </div>
            </div>
            <div className="category-item">
              <span className="icon">🎨</span>
              <div>
                <h3>Творчі фестивалі</h3>
                <p>Мистецькі змагання та конкурси</p>
              </div>
            </div>
            <div className="category-item">
              <span className="icon">🌍</span>
              <div>
                <h3>Міжнародні події</h3>
                <p>Участь у світових конкурсах</p>
              </div>
            </div>
            <div className="category-item">
              <span className="icon">⭐</span>
              <div>
                <h3>Рекорди університету</h3>
                <p>Унікальні та особливі досягнення</p>
              </div>
            </div>
          </div>
        </section>

        <section className="about-section">
          <h2>Статистика</h2>
          {loading ? (
            <div className="about-stats">
              <div className="stat">
                <h3>Завантаження...</h3>
                <p>Отримання даних</p>
              </div>
            </div>
          ) : (
            <div className="about-stats">
              <div className="stat">
                <h3>{stats.totalRecords}</h3>
                <p>Записів в базі</p>
              </div>
              <div className="stat">
                <h3>{stats.totalStudents}</h3>
                <p>Студентів нагороджено</p>
              </div>
              <div className="stat">
                <h3>{stats.totalFaculties}</h3>
                <p>Факультетів</p>
              </div>
              <div className="stat">
                <h3>{formatYears()}</h3>
                <p>Роки активності</p>
              </div>
            </div>
          )}
        </section>

        <section className="about-section charts-section">
          <h2>📊 Аналітика досягнень</h2>
          {loading ? (
            <div className="charts-loading">Завантаження графіків...</div>
          ) : (
            <div className="charts-grid">
              <div className="chart-container about-pie-chart">
                <h3>Розподіл по категоріях</h3>
                <ResponsiveContainer width="100%" height={340}>
                  <PieChart>
                    <Pie
                      data={chartData.categories}
                      cx="50%"
                      cy="50%"
                      startAngle={90}
                      endAngle={450}
                      isAnimationActive={false}
                      labelLine={false}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {chartData.categories.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Legend verticalAlign="bottom" align="center" content={renderPieLegend} />
                    <Tooltip
                      wrapperStyle={{ outline: 'none' }}
                      contentStyle={{
                        backgroundColor: isDarkMode ? '#0f172a' : '#ffffff',
                        borderColor: isDarkMode ? '#334155' : '#e2e8f0',
                        color: axisTickColor,
                        borderRadius: 8
                      }}
                      itemStyle={{ color: axisTickColor }}
                      labelStyle={{ color: axisTickColor }}
                      cursor={false}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="chart-container">
                <h3>Досягнення по факультетах</h3>
                <div style={{ width: '100%', height: facultiesLayout.height }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={chartData.faculties}
                      layout="vertical"
                      margin={{ top: 8, right: 12, bottom: 8, left: 8 }}
                      barCategoryGap="18%"
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                      <XAxis type="number" tick={{ fontSize: 12, fill: axisTickColor }} />
                      <YAxis
                        dataKey="name"
                        type="category"
                        width={facultiesLayout.yAxisWidth}
                        tick={{ fontSize: 12, fill: axisTickColor }}
                        tickLine={false}
                        axisLine={false}
                        interval={0}
                      />
                      <Tooltip
                        wrapperStyle={{ outline: 'none' }}
                        contentStyle={{
                          backgroundColor: isDarkMode ? '#0f172a' : '#ffffff',
                          borderColor: isDarkMode ? '#334155' : '#e2e8f0',
                          color: axisTickColor,
                          borderRadius: 8
                        }}
                        cursor={{ fill: isDarkMode ? 'rgba(15, 23, 42, 0.35)' : 'rgba(148, 163, 184, 0.12)' }}
                      />
                      <Bar dataKey="value" fill={barColor} radius={[0, 6, 6, 0]} maxBarSize={44}>
                        <LabelList
                          dataKey="value"
                          position="right"
                          style={{ fill: axisTickColor, fontSize: 12, fontWeight: 600 }}
                        />
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="chart-container full-width">
                <h3>Динаміка за роками</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={chartData.yearly}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                    <XAxis dataKey="year" tick={{ fontSize: 12, fill: axisTickColor }} />
                    <YAxis tick={{ fontSize: 12, fill: axisTickColor }} />
                    <Tooltip
                      wrapperStyle={{ outline: 'none' }}
                      contentStyle={{
                        backgroundColor: isDarkMode ? '#0f172a' : '#ffffff',
                        borderColor: isDarkMode ? '#334155' : '#e2e8f0',
                        color: axisTickColor,
                        borderRadius: 8
                      }}
                      cursor={{ stroke: isDarkMode ? '#334155' : '#94a3b8' }}
                    />
                    <Line type="monotone" dataKey="count" stroke="#16a34a" strokeWidth={3} dot={{ fill: '#16a34a', r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </section>

        <section className="about-section contact-section">
          <h2>Зв'яжіться з нами</h2>
          <div className="contact-info">
            <div className="contact-item">
              <strong>Телефон:</strong>
              <p>+380678819408</p>
            </div>
            <div className="contact-item">
              <strong>Адреса:</strong>
              <p>Івано-Франківськ, Україна</p>
            </div>
            <div className="contact-item">
              <strong>Години роботи:</strong>
              <p>Пн-Пт: 9:00 - 18:00</p>
            </div>
          </div>
        </section>

        <section className="about-section team-section">
          <h2>Команда проекту</h2>
          <p>
            Проект розроблений командою розробників, дизайнерів та менеджерів проекту. 
            Запущений в 2026 році.
          </p>
          <p>
            Ми постійно працюємо над вдосконаленням платформи та додаванням нових можливостей.
          </p>
          
          <div className="team-members">
            <div className="team-member">
              <div className="member-avatar">👨‍💻</div>
              <div className="member-info">
                <h3>Роман Чупирчук</h3>
                <p className="member-role">Frontend розробник</p>
                <div className="member-contacts">
                  <p>📧 roman.chupyrchuk.23@pnu.edu.ua</p>
                  <p>📱 +380678819408</p>
                </div>
              </div>
            </div>
            
            <div className="team-member">
              <div className="member-avatar">🗄️</div>
              <div className="member-info">
                <h3>Роман Штогрин</h3>
                <p className="member-role">Розробник баз даних</p>
                <div className="member-contacts">
                  <p>📧 roman.shtohryn.23@pnu.edu.ua</p>
                  <p>📱 +380679018248</p>
                </div>
              </div>
            </div>
            
            <div className="team-member">
              <div className="member-avatar">⚙️</div>
              <div className="member-info">
                <h3>Ярослав Ходак</h3>
                <p className="member-role">Backend розробник</p>
                <div className="member-contacts">
                  <p>📱 +380953467442</p>
                </div>
              </div>
            </div>
            
            <div className="team-member">
              <div className="member-avatar">🔍</div>
              <div className="member-info">
                <h3>Сергій Фенюк</h3>
                <p className="member-role">QA інженер / Дизайнер</p>
                <p className="member-responsibility">Відповідальний за тестування та дизайн</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default About;
