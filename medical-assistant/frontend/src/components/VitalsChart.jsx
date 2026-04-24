import {
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
} from 'chart.js'
import { Line } from 'react-chartjs-2'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler)

export default function VitalsChart({ history }) {
  const labels = history.map((item) => new Date(item.timestamp).toLocaleDateString())

  const data = {
    labels,
    datasets: [
      {
        label: 'Heart Rate',
        data: history.map((item) => item.heart_rate),
        borderColor: '#0B7A75',
        backgroundColor: 'rgba(11, 122, 117, 0.12)',
        fill: true,
        tension: 0.35,
      },
      {
        label: 'Oxygen',
        data: history.map((item) => item.oxygen),
        borderColor: '#D95D39',
        backgroundColor: 'rgba(217, 93, 57, 0.08)',
        fill: true,
        tension: 0.35,
      },
      {
        label: 'Glucose',
        data: history.map((item) => item.glucose),
        borderColor: '#D9A404',
        backgroundColor: 'rgba(217, 164, 4, 0.08)',
        fill: true,
        tension: 0.35,
      },
    ],
  }

  const options = {
    responsive: true,
    plugins: {
      legend: {
        labels: {
          font: {
            size: 16,
          },
        },
      },
    },
    scales: {
      x: {
        ticks: {
          font: {
            size: 14,
          },
        },
      },
      y: {
        ticks: {
          font: {
            size: 14,
          },
        },
      },
    },
  }

  return <Line data={data} options={options} />
}
