import React, { useEffect, useState, useRef } from 'react'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'
import axios from 'axios'
import tippy from 'tippy.js'
import 'tippy.js/dist/tippy.css'
import StatusUpdateModal from './StatusUpdateModal'
import {
  CContainer,
  CButton,
  CCard,
  CCardBody,
} from '@coreui/react'

const API_URL = import.meta.env.VITE_API_URL

function AppointmentCalendar() {
  const [events, setEvents] = useState([])
  const [statusModalVisible, setStatusModalVisible] = useState(false)
  const [selectedForStatus, setSelectedForStatus] = useState(null)
  const [calendarView, setCalendarView] = useState('dayGridMonth')
  const [isMobile, setIsMobile] = useState(false)
  const calendarRef = useRef(null)

  // Detect screen size
  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth < 768
      setIsMobile(mobile)
      
      // Get calendar API
      const calendarApi = calendarRef.current?.getApi()
      if (calendarApi) {
        if (mobile) {
          // Switch to day view on mobile
          calendarApi.changeView('timeGridDay')
          setCalendarView('timeGridDay')
        } else {
          // Switch to month view on desktop
          calendarApi.changeView('dayGridMonth')
          setCalendarView('dayGridMonth')
        }
      }
    }
    
    checkMobile()
    window.addEventListener('resize', checkMobile)
    
    return () => {
      window.removeEventListener('resize', checkMobile)
    }
  }, [])

  const fetchAppointments = async () => {
    try {
      const token = localStorage.getItem('token')

      const res = await axios.get(`${API_URL}/appointment/appointment-table`, {
        headers: { Authorization: `Bearer ${token}` },
      })

      const data = res.data.appointments || []

      const formatted = data.map((item) => ({
        id: item._id,
        title: item.appointmentName,
        start: item.startTime,
        end: item.endTime,
        color:
          item.status === 'Completed'
            ? '#198754'
            : item.status === 'Pending'
              ? '#ffc107'
              : item.status === 'Scheduled'
                ? '#0dcaf0'
                : item.status === 'Cancelled'
                  ? '#dc3545'
                  : '#dc3545',
        extendedProps: {
          status: item.status,
          startTime: item.startTime,
          endTime: item.endTime,
          clientName: item.clientId?.clientName || '—',
          appointmentName: item.appointmentName,
        },
      }))

      setEvents(formatted)
    } catch (error) {
      console.error('Calendar fetch error:', error)
    }
  }

  useEffect(() => {
    fetchAppointments()
  }, [])

  // Handle view change from mobile buttons
  const handleViewChange = (view) => {
    setCalendarView(view)
    const calendarApi = calendarRef.current?.getApi()
    if (calendarApi) {
      calendarApi.changeView(view)
    }
  }

  // Handle navigation for mobile
  const handleMobileNav = (action) => {
    const calendarApi = calendarRef.current?.getApi()
    if (calendarApi) {
      switch (action) {
        case 'prev':
          calendarApi.prev()
          break
        case 'today':
          calendarApi.today()
          break
        case 'next':
          calendarApi.next()
          break
        default:
          break
      }
    }
  }

  return (
    <CContainer fluid className="p-0 p-md-3">
      <div className="p-3 p-md-0">
        {/* Header Section */}
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center mb-3 mb-md-4">
          <h3 className="fw-semibold mb-3 mb-md-0 fs-4 fs-md-3">Appointments Calendar</h3>
          
          {/* Mobile View Controls */}
          <div className="d-md-none w-100 mb-3">
            <CCard className="shadow-sm">
              <CCardBody className="p-2">
                <div className="d-flex justify-content-between gap-1">
                  <CButton 
                    color={calendarView === 'dayGridMonth' ? 'primary' : 'light'}
                    size="sm"
                    className="flex-fill"
                    onClick={() => handleViewChange('dayGridMonth')}
                  >
                    Month
                  </CButton>
                  <CButton 
                    color={calendarView === 'timeGridWeek' ? 'primary' : 'light'}
                    size="sm"
                    className="flex-fill"
                    onClick={() => handleViewChange('timeGridWeek')}
                  >
                    Week
                  </CButton>
                  <CButton 
                    color={calendarView === 'timeGridDay' ? 'primary' : 'light'}
                    size="sm"
                    className="flex-fill"
                    onClick={() => handleViewChange('timeGridDay')}
                  >
                    Day
                  </CButton>
                </div>
              </CCardBody>
            </CCard>
          </div>

          {/* Status Legend - Desktop */}
          <div className="d-none d-md-flex gap-2">
            <div className="d-flex align-items-center gap-1">
              <div style={{ width: '12px', height: '12px', backgroundColor: '#198754', borderRadius: '2px' }}></div>
              <small>Completed</small>
            </div>
            <div className="d-flex align-items-center gap-1">
              <div style={{ width: '12px', height: '12px', backgroundColor: '#ffc107', borderRadius: '2px' }}></div>
              <small>Pending</small>
            </div>
            <div className="d-flex align-items-center gap-1">
              <div style={{ width: '12px', height: '12px', backgroundColor: '#0dcaf0', borderRadius: '2px' }}></div>
              <small>Scheduled</small>
            </div>
            <div className="d-flex align-items-center gap-1">
              <div style={{ width: '12px', height: '12px', backgroundColor: '#dc3545', borderRadius: '2px' }}></div>
              <small>Cancelled</small>
            </div>
          </div>
        </div>

        {/* Mobile Status Legend */}
        <div className="d-md-none mb-3">
          <CCard className="shadow-sm">
            <CCardBody className="p-2">
              <div className="row g-1 text-center">
                <div className="col-3">
                  <div className="d-flex flex-column align-items-center">
                    <div style={{ width: '10px', height: '10px', backgroundColor: '#198754', borderRadius: '2px', marginBottom: '2px' }}></div>
                    <small className="text-muted">Completed</small>
                  </div>
                </div>
                <div className="col-3">
                  <div className="d-flex flex-column align-items-center">
                    <div style={{ width: '10px', height: '10px', backgroundColor: '#ffc107', borderRadius: '2px', marginBottom: '2px' }}></div>
                    <small className="text-muted">Pending</small>
                  </div>
                </div>
                <div className="col-3">
                  <div className="d-flex flex-column align-items-center">
                    <div style={{ width: '10px', height: '10px', backgroundColor: '#0dcaf0', borderRadius: '2px', marginBottom: '2px' }}></div>
                    <small className="text-muted">Scheduled</small>
                  </div>
                </div>
                <div className="col-3">
                  <div className="d-flex flex-column align-items-center">
                    <div style={{ width: '10px', height: '10px', backgroundColor: '#dc3545', borderRadius: '2px', marginBottom: '2px' }}></div>
                    <small className="text-muted">Cancelled</small>
                  </div>
                </div>
              </div>
            </CCardBody>
          </CCard>
        </div>

        {/* Calendar Container */}
        <div className="border rounded shadow-sm bg-white">
          <FullCalendar
            ref={calendarRef}
            plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
            initialView={isMobile ? 'timeGridDay' : 'dayGridMonth'}
            viewDidMount={(viewInfo) => {
              setCalendarView(viewInfo.view.type)
            }}
            events={events}
            height={isMobile ? '70vh' : '85vh'}
            eventTimeFormat={{
              hour: '2-digit',
              minute: '2-digit',
              hour12: true,
            }}
            headerToolbar={{
              left: isMobile ? '' : 'prev,next today',
              center: 'title',
              right: isMobile ? '' : 'dayGridMonth,timeGridWeek,timeGridDay',
            }}
            views={{
              dayGridMonth: {
                titleFormat: { year: 'numeric', month: 'long' },
                dayMaxEventRows: true, // Show all events, no "+ more" links
                dayMaxEvents: 99, // Set high to show all events
              },
              timeGridWeek: {
                titleFormat: { year: 'numeric', month: 'short', day: 'numeric' },
                dayMaxEventRows: true,
                dayMaxEvents: 99,
              },
              timeGridDay: {
                titleFormat: { year: 'numeric', month: 'long', day: 'numeric' },
                dayMaxEventRows: true,
                dayMaxEvents: 99,
              }
            }}
            eventDidMount={(info) => {
              const event = info.event
              const { status, startTime, endTime, clientName, appointmentName } = event.extendedProps

              // For mobile, ensure events are fully visible
              if (isMobile) {
                info.el.style.marginTop = '2px'
                info.el.style.marginBottom = '2px'
                info.el.style.padding = '6px'
                info.el.style.fontSize = '14px'
              }

              tippy(info.el, {
                content: `
                  <div style="
                    background: white;
                    color: #222;
                    border-radius: 6px;
                    padding: ${isMobile ? '8px' : '10px'};
                    font-family: 'Inter', sans-serif; 
                    line-height: 1.4;
                    box-shadow: 0 2px 8px rgba(0,0,0,0.15);
                    max-width: ${isMobile ? '250px' : '300px'};
                    font-size: ${isMobile ? '13px' : '14px'};
                  ">
                    <div style="font-weight: 600; margin-bottom: 6px;">
                      ${appointmentName}
                    </div>
                    
                    <div style="margin-bottom: 4px; font-size: ${isMobile ? '12px' : '13px'}">
                      <strong>Client:</strong> ${clientName}
                    </div>

                    <div style="margin-bottom: 6px;">
                      <strong>Status:</strong>
                      <span style="
                        padding: 2px 6px;
                        border-radius: 4px;
                        font-size: ${isMobile ? '11px' : '12px'};
                        font-weight: 600;
                        color: white;
                        background: ${
                          status === 'Completed'
                            ? '#4CAF50'
                            : status === 'Pending'
                              ? '#FF9800'
                              : status === 'Scheduled'
                                ? '#2196F3'
                                : status === 'Cancelled'
                                  ? '#f32121'
                                  : '#f32121'
                        };
                        margin-left: 4px;
                      ">
                        ${status}
                      </span>
                    </div>

                    <div style="font-size: ${isMobile ? '12px' : '13px'}">
                      <div><strong>Start:</strong> ${new Date(startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                      <div><strong>End:</strong> ${new Date(endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                    </div>
                    
                    ${isMobile ? '<div style="margin-top: 6px; font-size: 11px; color: #666;">Tap to update status</div>' : ''}
                  </div>
                `,
                allowHTML: true,
                theme: 'light-border',
                placement: isMobile ? 'bottom' : 'top',
                animation: 'fade',
                duration: 150,
              })
            }}
            eventClick={(info) => {
              info.jsEvent.preventDefault()

              setSelectedForStatus({
                _id: info.event.id,
                appointmentName: info.event.title,
                status: info.event.extendedProps.status,
                startTime: info.event.extendedProps.startTime,
                endTime: info.event.extendedProps.endTime,
              })

              setStatusModalVisible(true)
            }}
            // Mobile optimizations to show all appointments directly
            slotMinTime={isMobile ? "06:00:00" : "00:00:00"}
            slotMaxTime={isMobile ? "22:00:00" : "24:00:00"}
            allDaySlot={!isMobile}
            dayMaxEvents={99} // Set high to prevent "+ more" links
            dayMaxEventRows={true} // Show all events in rows
            moreLinkClick={isMobile ? 'popover' : 'day'} // Use popover on mobile
            eventMaxStack={1}
            nowIndicator={true}
            editable={!isMobile}
            selectable={!isMobile}
            weekends={true}
            dayHeaderFormat={isMobile ? { weekday: 'short' } : { weekday: 'long' }}
            slotLabelFormat={isMobile ? { hour: '2-digit', minute: '2-digit', hour12: true } : undefined}
            // Remove the "+ more" popover on mobile
            eventDisplay="block"
            eventOrder="start,-duration,allDay,title"
          />
        </div>

        {/* Mobile Navigation Buttons */}
        {isMobile && (
          <div className="d-flex justify-content-between mt-3">
            <CButton 
              color="light" 
              size="sm"
              onClick={() => handleMobileNav('prev')}
            >
              Previous
            </CButton>
            <CButton 
              color="light" 
              size="sm"
              onClick={() => handleMobileNav('today')}
            >
              Today
            </CButton>
            <CButton 
              color="light" 
              size="sm"
              onClick={() => handleMobileNav('next')}
            >
              Next
            </CButton>
          </div>
        )}
      </div>

      {/* Status Modal */}
      <StatusUpdateModal
        visible={statusModalVisible}
        setVisible={setStatusModalVisible}
        appointment={selectedForStatus}
        refresh={fetchAppointments}
      />
    </CContainer>
  )
}

export default AppointmentCalendar