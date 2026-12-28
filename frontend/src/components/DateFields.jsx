import { toDay } from "../utils/dates";
import Field from "./Field";

const addDay = (day) => toDay(new Date(day).getTime() + 86400000);

const DateFields = ({ dates, onChange, errors }) => {
  const today = toDay(Date.now());
  return (
    <div className="date-fields">
      <Field
        label="Check-in"
        type="date"
        min={today}
        value={dates.startDate}
        onChange={(startDate) => onChange({ ...dates, startDate })}
        error={errors.startDate}
        required
      />
      <Field
        label="Check-out"
        type="date"
        min={addDay(dates.startDate || today)}
        value={dates.endDate}
        onChange={(endDate) => onChange({ ...dates, endDate })}
        error={errors.endDate}
        required
      />
    </div>
  );
};

export default DateFields;
