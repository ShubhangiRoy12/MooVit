import CalendarHeatmap from "react-calendar-heatmap";
import "react-calendar-heatmap/dist/styles.css";

const values = moods.map(item => ({
    date: item.date,
    count: moodValue(item.mood),
    mood: item.mood
}));

const moodValue = (mood) => {
    switch(mood){

        case "Very Happy":
            return 5;

        case "Happy":
            return 4;

        case "Neutral":
            return 3;

        case "Sad":
            return 2;

        case "Very Sad":
            return 1;

        default:
            return 0;
    }
}

<CalendarHeatmap

startDate={new Date('2026-01-01')}

endDate={new Date('2026-12-31')}

values={values}

classForValue={(value)=>{

if(!value){

return 'color-empty'

}

return `color-scale-${value.count}`

}}

tooltipDataAttrs={(value)=>({

'data-tip':

value

? `${value.date} : ${value.mood}`

: 'No mood logged'

})}

/>

const [currentMonth,setCurrentMonth] = useState(new Date());

setCurrentMonth(addMonths(currentMonth,1))

subMonths(currentMonth,1)

moods.length

const freq = {};