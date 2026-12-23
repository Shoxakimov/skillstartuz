import { useState } from "react";

const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } };
function useStored(key, initial) {
  const [value, setValue] = useState(() => load(key, initial));
  return [value, (v) => { setValue(v); save(key, v); }];
}

// Демо-данные: сфера, должности, задание
const groups = [
  ["IT", ["Младший веб-разработчик", "Тестировщик (QA)", "Помощник сисадмина", "Младший аналитик данных"], "Опишите, как бы вы нашли причину ошибки на сайте."],
  ["Маркетинг", ["Помощник SMM-менеджера", "Копирайтер", "Контент-мейкер"], "Придумайте три поста для открытия кафе."],
  ["Дизайн", ["Графический дизайнер", "UI/UX-стажёр", "Видеомонтажёр"], "Опишите идею афиши для студенческой ярмарки."],
  ["Финансы", ["Помощник бухгалтера", "Кассир", "Стажёр в банке"], "Посчитайте расходы магазина за неделю на своём примере."],
  ["Продажи и сервис", ["Продавец-консультант", "Оператор колл-центра", "Администратор"], "Как вы ответите недовольному клиенту?"],
  ["Образование", ["Помощник учителя", "Репетитор английского", "Вожатый"], "Составьте план занятия на 20 минут."],
  ["Инженерия и логистика", ["Помощник инженера", "Помощник логиста", "Чертёжник"], "Опишите, как вы спланируете доставку по трём адресам."],
  ["Офис", ["HR-ассистент", "Переводчик-стажёр", "Офис-менеджер"], "Напишите письмо с приглашением на собеседование."],
];
const kinds = ["Стажировка", "Работа", "Практика"];
const demo = groups.flatMap(([area, titles, task]) =>
  titles.map((title, i) => ({ id: area + title, area, title, task, kind: kinds[i % 3], company: `Демо-компания «${area}»` })));

function Landing({ onPick }) {
  const [n, setN] = useState(10);
  return (
    <>
      <section className="hero">
        <p className="logo">Первый опыт</p>
        <h1>Без работы нет опыта. Без опыта нет работы.</h1>
        <p>Мы разрываем этот круг: вакансии, стажировки и практика в Ташкенте, где вместо стажа нужно выполнить короткое задание.</p>
        <div className="row">
          <button onClick={() => onPick("seeker")}>Найти первую работу</button>
          <button onClick={() => onPick("boss")}>Найти начинающих специалистов</button>
        </div>
      </section>
      <section className="stat">
        <strong>11,4%</strong>
        <p>Уровень безработицы среди молодёжи 15–24 лет в Узбекистане в 2025 году. Модельная оценка МОТ, данные Всемирного банка.</p>
      </section>
      <h2>Как это работает</h2>
      <ol className="grid">
        <li><b>Профиль</b>Образование, навыки и резюме.</li>
        <li><b>Задание</b>Покажите, что умеете, даже без стажа.</li>
        <li><b>Первый опыт</b>Работодатель видит ваше решение и приглашает.</li>
      </ol>
      <h2>Начинаем с Ташкента</h2>
      <ol className="grid">
        <li><b>Партнёры</b>Договариваемся с университетами и небольшими компаниями.</li>
        <li><b>Проверка спроса</b>Немного вакансий, отзывы, улучшения.</li>
        <li><b>Рост</b>Крупные расходы только после подтверждения, что сервис нужен.</li>
      </ol>
      <section className="money">
        <h2>Платят работодатели, студентам бесплатно</h2>
        <ul>
          <li>Платное размещение вакансий</li>
          <li>Продвижение вакансий выше в поиске</li>
          <li>Подписка на расширенный поиск сотрудников</li>
        </ul>
        <label>Платящих компаний: {n}
          <input type="range" min="10" max="500" step="10" value={n} onChange={(e) => setN(+e.target.value)} />
        </label>
        <strong>{(n * 150000).toLocaleString("ru-RU")} сумов</strong>
        <p>Пример расчёта: одно размещение за 150 000 сумов на компанию. Это не прогноз. На старте первые размещения бесплатны.</p>
      </section>
    </>
  );
}

function Register({ role, setRole, onDone }) {
  const submit = (e) => { e.preventDefault(); onDone({ role, ...Object.fromEntries(new FormData(e.target)) }); };
  return (
    <form id="reg" className="box" onSubmit={submit}>
      <h2>Регистрация</h2>
      <div className="row">
        {[["seeker", "Ищу работу"], ["boss", "Я работодатель"]].map(([r, label]) => (
          <button type="button" key={r} aria-pressed={role === r} onClick={() => setRole(r)}>{label}</button>
        ))}
      </div>
      <label>{role === "boss" ? "Название компании" : "Имя"}<input name="name" required /></label>
      <label>Телефон или email<input name="contact" required /></label>
      {role === "seeker" && <label>Образование и навыки<input name="skills" placeholder="Вуз, курс, что умеете" /></label>}
      {role === "seeker" && <label>Резюме (коротко о себе)<textarea name="cv" rows="3" /></label>}
      <button className="go">Зарегистрироваться</button>
    </form>
  );
}

function Jobs({ jobs }) {
  const [q, setQ] = useState("");
  const [area, setArea] = useState("");
  const [open, setOpen] = useState(null);
  const [sent, setSent] = useStored("sent2", []);
  const [answer, setAnswer] = useState("");
  const shown = jobs.filter((j) => (!area || j.area === area) && `${j.title} ${j.company}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <div className="filters">
        <input placeholder="Поиск вакансии" aria-label="Поиск" value={q} onChange={(e) => setQ(e.target.value)} />
        <select aria-label="Сфера" value={area} onChange={(e) => setArea(e.target.value)}>
          <option value="">Все сферы</option>
          {groups.map(([a]) => <option key={a}>{a}</option>)}
        </select>
      </div>
      <p>Найдено вакансий: {shown.length}</p>
      {shown.map((j) => (
        <article key={j.id}>
          <h3>{j.title}</h3>
          <p>{j.company}. {j.kind}, без опыта</p>
          {sent.includes(j.id) ? <b>Ответ сохранён</b> : open === j.id ? (
            <>
              <p>Задание: {j.task}</p>
              <textarea rows="4" aria-label="Ваш ответ" value={answer} onChange={(e) => setAnswer(e.target.value)} />
              <button className="go" onClick={() => { if (answer.trim()) { setSent([...sent, j.id]); setOpen(null); } }}>Отправить ответ</button>
            </>
          ) : <button onClick={() => { setOpen(j.id); setAnswer(""); }}>Выполнить задание</button>}
        </article>
      ))}
    </>
  );
}

function Employer({ user, mine, setMine }) {
  const submit = (e) => {
    e.preventDefault();
    setMine([{ ...Object.fromEntries(new FormData(e.target)), id: String(Date.now()), company: user.name }, ...mine]);
    e.target.reset();
  };
  return (
    <>
      <form className="box" onSubmit={submit}>
        <h2>Новая вакансия (бесплатно)</h2>
        <label>Должность<input name="title" required /></label>
        <label>Сфера<select name="area">{groups.map(([a]) => <option key={a}>{a}</option>)}</select></label>
        <label>Тип<select name="kind">{kinds.map((k) => <option key={k}>{k}</option>)}</select></label>
        <label>Тестовое задание<textarea name="task" required /></label>
        <button className="go">Опубликовать вакансию</button>
      </form>
      <h2>Ваши вакансии</h2>
      {mine.filter((j) => j.company === user.name).map((j) => <article key={j.id}><h3>{j.title}</h3><p>{j.area}, {j.kind}</p></article>)}
    </>
  );
}

const css = `
:root{color-scheme:light}
*{box-sizing:border-box}
body{margin:0;background:#f7faff;color:#24324f;font:16px/1.5 system-ui,sans-serif}
main{width:min(960px,100%);margin:auto;padding:24px 16px}
header{display:flex;justify-content:space-between;gap:8px;align-items:center;border-bottom:4px solid #ffd66b;padding-bottom:12px;margin-bottom:12px}
.box,article{background:#fff;border:1px solid #dbe5f5;border-radius:12px;padding:16px;margin:12px 0}
input,select,textarea{box-sizing:border-box;width:100%;min-width:0;font:inherit;color:inherit;background:#fff;border:1px solid #c9d6ee;border-radius:8px;padding:10px;margin:4px 0 10px}
button{font:inherit;padding:9px 14px;border-radius:8px;border:1px solid #3b6ee8;background:#fff;color:#2b59c9;cursor:pointer;max-width:100%}
button.go,button[aria-pressed=true]{background:#3b6ee8;color:#fff}
.row{display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap}h3{margin:0}
.filters{display:grid;grid-template-columns:minmax(0,1fr) minmax(180px,240px);gap:8px;align-items:start}
.filters input,.filters select{margin:0}
h1{font-size:clamp(2.1rem,7vw,3.6rem);line-height:1.08;margin:12px 0}
h2{margin:36px 0 8px;line-height:1.2}
.hero{background:linear-gradient(135deg,#2f5bea,#7447e8);color:#fff;border-radius:24px;padding:32px 24px}
.hero button{background:#ffd66b;border-color:#ffd66b;color:#1d2746;font-weight:700}
.logo{font-weight:800;margin:0}
.stat{display:flex;gap:20px;align-items:center;flex-wrap:wrap;margin-top:24px}
.stat strong{font-size:4.5rem;line-height:1;color:#e8590c}
.stat p{flex:1;min-width:220px}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px;padding:0;list-style-position:inside}
.grid li{background:#fff;border-top:5px solid #7447e8;border-radius:12px;padding:16px}
.grid b{display:block;font-size:1.15rem}
.money{background:#fff1c7;border-radius:24px;padding:4px 24px 16px;margin-top:36px}
.money strong{font-size:clamp(1.8rem,6vw,2.8rem)}
@media (max-width:600px){
  main{padding:12px}
  header{align-items:flex-start}
  header b{min-width:0;overflow-wrap:anywhere}
  .box,article{padding:14px;border-radius:10px}
  .hero{border-radius:16px;padding:24px 16px}
  h1{font-size:clamp(2rem,12vw,3rem)}
  h2{margin-top:28px}
  .row{gap:8px}
  .hero .row button{width:100%}
  #reg .row button{flex:1 1 140px}
  .filters{grid-template-columns:1fr}
  .filters input,.filters select{margin:0}
  .stat{gap:8px}
  .stat strong{font-size:3.5rem}
  .stat p{flex-basis:100%;min-width:0}
  .grid{grid-template-columns:1fr}
  .money{border-radius:16px;padding:4px 16px 16px}
}
@media (max-width:380px){
  main{padding:8px}
  .hero{padding:20px 12px}
  .box,article{padding:12px}
  .row button{width:100%}
  .stat strong{font-size:3rem}
}
`;

export default function App() {
  const [user, setUser] = useStored("user2", null);
  const [mine, setMine] = useStored("jobs2", []);
  const [role, setRole] = useState("seeker");
  const pick = (r) => { setRole(r); document.getElementById("reg").scrollIntoView({ behavior: "smooth" }); };
  return (
    <main>
      <style>{css}</style>
      {!user ? <><Landing onPick={pick} /><Register role={role} setRole={setRole} onDone={setUser} /></> : (
        <>
          <header><b>Первый опыт: {user.name}</b><button onClick={() => setUser(null)}>Выйти</button></header>
          {user.role === "boss" ? <Employer user={user} mine={mine} setMine={setMine} /> : <Jobs jobs={[...mine, ...demo]} />}
        </>
      )}
    </main>
  );
}