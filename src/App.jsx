import { useState } from 'react'
import './App.css'

function App() {
  const [startDateTime, setStartDateTime] = useState('')
  const [endDateTime, setEndDateTime] = useState('')
  const [orders, setOrders] = useState([])
  const [showTable, setShowTable] = useState(false)
  const [loading, setLoading] = useState(false)

  const formatDateTime = (date) => {
    return date ? date.replace('T', ' ').split('.')[0] : ''
  }

  const searchOrder = async () => {
    if (!startDateTime || !endDateTime) {
      alert('Пожалуйста, заполните обе даты')
      return
    }

    const time_in = startDateTime.replace('T', ' ') + ':00.000'
    const time_out = endDateTime.replace('T', ' ') + ':00.000'

    const url = `http://192.168.20.235:6060/get_date_work_order/${time_in}/${time_out}`

    setLoading(true)
    try {
      const response = await fetch(url)
      const data = await response.json()
      
      let dataArray = []

      if (Array.isArray(data)) {
        dataArray = data
      } else if (data && typeof data === 'object') {
        for (let key in data) {
          if (Array.isArray(data[key])) {
            dataArray = data[key]
            break
          }
        }
        
        if (dataArray.length === 0) {
          dataArray = [data]
        }
      }

      setOrders(dataArray)
      setShowTable(dataArray.length > 0)
    } catch (error) {
      console.error('Ошибка при получении данных:', error)
      setShowTable(false)
      alert('Произошла ошибка при загрузке данных')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app">
      <div className="search-container">
        <label>Начальная дата и время:</label>
        <input
          type="datetime-local"
          value={startDateTime}
          onChange={(e) => setStartDateTime(e.target.value)}
        />
        
        <label>Конечная дата и время:</label>
        <input
          type="datetime-local"
          value={endDateTime}
          onChange={(e) => setEndDateTime(e.target.value)}
        />
        
        <button onClick={searchOrder} disabled={loading}>
          {loading ? 'Загрузка...' : 'Поиск'}
        </button>
      </div>

      {showTable && (
        <table className="result-table">
          <thead>
            <tr className="table-header">
              <th>Филиал</th>
              <th>Создан</th>
              <th>Номер</th>
              <th>id</th>
              <th>гид 1С</th>
              <th>Обновлен</th>
              <th>Пробег</th>
              <th>Статус</th>
              <th>Предупреждения до</th>
              <th>дата создания 1С</th>
              <th>Предупреждения после</th>
              <th>Дата закрытия 1С</th>
              <th>Рекомендации</th>
              <th>id машины</th>
              <th>id клиентa</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((item, index) => (
              <tr key={index}>
                <td>{item.branch_id || ''}</td>
                <td>{formatDateTime(item.created_at) || ''}</td>
                <td>{item.work_order_number || ''}</td>
                <td>{item.id || ''}</td>
                <td>{item.work_order_guid_1C || ''}</td>
                <td>{formatDateTime(item.updated_at) || ''}</td>
                <td>{item.mileage || ''}</td>
                <td>{item.status || ''}</td>
                <td>{item.warnings_before || ''}</td>
                <td>{formatDateTime(item.date_created_1C) || ''}</td>
                <td>{item.warnings_after || ''}</td>
                <td>{formatDateTime(item.date_closed_1C) || ''}</td>
                <td>{item.recommendations || ''}</td>
                <td>{item.car_id || ''}</td>
                <td>{item.client_id || ''}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

export default App