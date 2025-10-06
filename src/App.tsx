import { useMemo, useState } from 'react';
import DatePicker from "react-datepicker";
import { DatePickerProps } from 'react-datepicker/src';

import { TableName } from './types';
import { SimpleLineChart } from './components/SimpleLineChart';
import { useChartData } from './hooks/useChartData';

// TODO: не стал заморачивать с тем, почему datepicker не дружит с vite.
//  Сделал вот такой быстрый костыль по причине того, что это тестовое задание
//  Надеюсь на понимание 🙃
import "./react-datepicker.min.css";
import s from './App.module.css';

function App() {
  const [activeTab, setActiveTab] = useState<TableName>(TableName.TEMPERATURE);

  const {
    data,
    from, to, setFrom, setTo,
    minDate, maxDate, yearCount,
    isLoading,
  } = useChartData(activeTab);

  const commonDatepickerProps: DatePickerProps = {
    showMonthDropdown: true,
    showYearDropdown: true,
    scrollableYearDropdown: true,
    scrollableMonthYearDropdown: true,
    yearDropdownItemNumber: yearCount,
    maxDate: maxDate,
    startDate: from,
    endDate: to,
    dateFormat: "yyyy-MM-dd",
    portalId: "root",
    className: s.datepicker,
  };

  const onlyValues = useMemo(() => {
    // TODO: данные можно и в самом графике нормализовать,
    //  чтобы 2 раза по циклу не бегать, но пусть будет так
    return data.map(d => d.v);
  }, [data]);

  return (
    <div className={s.container}>
      <h1 className={s.title}>Архив метеослужбы</h1>

      <div className={s.mainContent}>
        <aside className={s.aside}>
          <button
            type="button"
            aria-label="Показать архив температуры"
            disabled={activeTab === TableName.TEMPERATURE}
            // TODO: тут можно взять либу classnames, но пусть будет так
            className={activeTab === TableName.TEMPERATURE ? s.activeButton : undefined}
            onClick={() => setActiveTab(TableName.TEMPERATURE)}
          >
            Температура
          </button>
          <button
            type="button"
            aria-label="Показать архив осадков"
            disabled={activeTab === TableName.PRECIPITATION}
            className={activeTab === TableName.PRECIPITATION ? s.activeButton : undefined}
            onClick={() => setActiveTab(TableName.PRECIPITATION)}
          >
            Осадки
          </button>
        </aside>

        <main className={s.main}>
          <div className={s.datepickerWrapper}>
            <DatePicker
              {...commonDatepickerProps}
              selectsStart
              selected={from}
              onChange={setFrom}
              minDate={minDate}
              dateFormat="yyyy-MM-dd"
              portalId="root"
              placeholderText="От"
            />
            <DatePicker
              {...commonDatepickerProps}
              selectsEnd
              selected={to}
              onChange={setTo}
              minDate={from ?? minDate}
              placeholderText="До"
            />
          </div>

          <div className={s.chartWrapper}>
            {isLoading ? (
              <div className={s.loading}>
                К сожалению, ничего не бывает мгновенно. Подожди немного 🥰
              </div>
            ) : (
              <SimpleLineChart
                values={onlyValues}
                height={320}
              />
            )}
          </div>
        </main>
      </div>

      <div className={s.postScriptum}>
        P.S. График может моргать из-за React.StrictMode, не стал его отключать
      </div>
    </div>
  );
}

export default App;
