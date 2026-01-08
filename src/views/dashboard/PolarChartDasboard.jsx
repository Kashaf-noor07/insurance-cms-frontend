import React, { useEffect, useRef, useState } from 'react'
import axios from 'axios'
import { CChart } from '@coreui/react-chartjs'
import { getStyle } from '@coreui/utils'
import { CCard, CCardBody } from '@coreui/react'

function PolarChartDashboard() {
  const chartRef = useRef(null)
  const containerRef = useRef(null)

  const API_URL = import.meta.env.VITE_API_URL

  const [chartData, setChartData] = useState(null)
  const [containerWidth, setContainerWidth] = useState(0)

  useEffect(() => {
    fetchAppointmentStats()
  }, [])

  const fetchAppointmentStats = async () => {
    try {
      const res = await axios.get(
        `${API_URL}/appointment/appointment-chart-dashboard`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        },
      )

      const byStatus = res.data.stats.byStatus

      setChartData({
        labels: Object.keys(byStatus),
        datasets: [
          {
            data: Object.values(byStatus),
            backgroundColor: [
              '#4CAF50',
              '#F44336',
              '#2196F3',
              '#FFC107',
            ],
          },
        ],
      })
    } catch (error) {
      console.error('Error loading appointment stats', error)
    }
  }

  // ✅ Fix chart shrinking after reload
  useEffect(() => {
    const updateWidth = () => {
      if (containerRef.current) {
        setContainerWidth(containerRef.current.offsetWidth)
      }
    }

    updateWidth()
    window.addEventListener('resize', updateWidth)
    return () => window.removeEventListener('resize', updateWidth)
  }, [])

  // ✅ Handle CoreUI dark/light mode change
  useEffect(() => {
    const handleColorSchemeChange = () => {
      const chart = chartRef.current
      if (!chart) return

      if (chart.options.plugins?.legend?.labels) {
        chart.options.plugins.legend.labels.color = getStyle('--cui-body-color')
      }

      if (chart.options.scales?.r) {
        chart.options.scales.r.grid.color =
          getStyle('--cui-border-color-translucent')
        chart.options.scales.r.ticks.color = getStyle('--cui-body-color')
        chart.options.scales.r.angleLines.color =
          getStyle('--cui-border-color-translucent')
        chart.options.scales.r.pointLabels.color =
          getStyle('--cui-body-color')
      }

      chart.update()
    }

    document.documentElement.addEventListener(
      'ColorSchemeChange',
      handleColorSchemeChange,
    )

    return () =>
      document.documentElement.removeEventListener(
        'ColorSchemeChange',
        handleColorSchemeChange,
      )
  }, [])

  const options = {
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: getStyle('--cui-body-color'),
        },
      },
    },
    scales: {
      r: {
        beginAtZero: true,
        grid: {
          color: getStyle('--cui-border-color-translucent'),
        },
        ticks: {
          color: getStyle('--cui-body-color'),
        },
        angleLines: {
          color: getStyle('--cui-border-color-translucent'),
        },
        pointLabels: {
          color: getStyle('--cui-body-color'),
        },
      },
    },
  }

  return (
  <div>
      <h5 className="mb-3 mt-3 text-center fw-bold">
        Appointments Status Overview
      </h5>

      <CCardBody
        ref={containerRef}
        style={{ height: '320px', position: 'relative' }}
      >
        {chartData && containerWidth > 0 ? (
          <div
            style={{
              width: '100%',
              height: '100%',
              minHeight: '280px',
              position: 'relative',
            }}
          >
            <CChart
              ref={chartRef}
              type="polarArea"
              data={chartData}
              options={options}
              style={{
                width: '100%',
                height: '100%',
              }}
            />
          </div>
        ) : (
          <p className="text-center">Loading chart...</p>
        )}
      </CCardBody>
  </div>
  )
}

export default PolarChartDashboard
