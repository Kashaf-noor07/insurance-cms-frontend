import React, { useState } from 'react'
import {
  CModal,
  CModalBody,
  CButton,
  CRow,
  CCol,
  CCard,
  CCardBody,
  CBadge,
  CNav,
  CNavItem,
  CNavLink,
  CTabContent,
  CTabPane,
  CModalHeader,
  CModalTitle,
} from '@coreui/react'
import { AiOutlineClose } from 'react-icons/ai'

function AppointmentDetailsPage({ visible, setVisible, appointmentDetails }) {
  const [activeTab, setActiveTab] = useState('personal')

  if (!appointmentDetails) return null

  const { appointment } = appointmentDetails
  // Duration formatting function
  const formatDuration = (minutes) => {
    if (!minutes || minutes === 0) return '—';
    
    const totalMinutes = Number(minutes);
    
    if (totalMinutes < 60) {
      return `${Math.round(totalMinutes)} min`;
    } else if (totalMinutes < 1440) {
      const hours = totalMinutes / 60;
      return `${hours.toFixed(1)} hour${hours === 1 ? '' : 's'}`;
    } else if (totalMinutes < 43200) {
      const days = totalMinutes / 1440;
      return `${days.toFixed(1)} day${days === 1 ? '' : 's'}`;
    } else if (totalMinutes < 525600) {
      const months = totalMinutes / 43200;
      return `${months.toFixed(1)} month${months === 1 ? '' : 's'}`;
    } else {
      const years = totalMinutes / 525600;
      return `${years.toFixed(1)} year${years === 1 ? '' : 's'}`;
    }
  };
  return (
    <CModal
      visible={visible}
      onClose={() => setVisible(false)}
      size="lg"
      fullscreen="md"
      className="appointment-details-modal"
    >
      <div
        className="position-relative text-white"
        style={{
          background: 'linear-gradient( #3e4449ff, #979797ff, #fafafaff)',
        }}
      >
        {/* --- Close (X) Button --- */}
        <CButton
          className="position-absolute top-0 end-0 m-2 m-md-3 text-white"
          onClick={() => setVisible(false)}
          style={{
            border: 'none',
            background: 'transparent',
          }}
        >
          <AiOutlineClose size={18} />
        </CButton>

        {/* --- Header Content --- */}
        <div className="p-3 p-md-4 d-flex align-items-center gap-3">
          <img
            src="https://seasonedmeal.reshortai.com/admin/assets/images/users/dummy.jpg"
            alt="appointment"
            className="rounded-circle border border-3 border-white"
            style={{ 
              width: '60px', 
              height: '60px', 
              objectFit: 'cover',
              flexShrink: 0 
            }}
          />
          <div className="flex-grow-1 min-w-0">
            <h4 className="mb-0 fw-bold text-white fs-5 fs-md-4 text-truncate">
              {appointment.clientId?.clientName || '—'}
            </h4>
            <p className="mb-0 text-white small text-truncate">{appointment.name || '—'}</p>
          </div>
        </div>
      </div>

      {/* Modal Body */}
      <CModalBody className="p-3 p-md-4">
        {/* Tabs Navigation - Responsive */}
        <div className="border-bottom mb-3">
          <CNav 
            variant="pills" 
            role="tablist" 
            className="d-flex flex-nowrap overflow-auto pb-1"
            style={{ gap: '4px' }}
          >
            <CNavItem className="flex-shrink-0">
              <CNavLink
                active={activeTab === 'personal'}
                onClick={() => setActiveTab('personal')}
                className="fw-semibold px-3 px-md-4 py-2"
              >
                <i className="bi bi-person-lines-fill me-1 me-md-2"></i>
                <span className="d-none d-md-inline">Appointment Info</span>
                <span className="d-md-none">Info</span>
              </CNavLink>
            </CNavItem>
            <CNavItem className="flex-shrink-0">
              <CNavLink
                active={activeTab === 'deadline'}
                onClick={() => setActiveTab('deadline')}
                className="fw-semibold px-3 px-md-4 py-2"
              >
                <i className="bi bi-geo-alt-fill me-1 me-md-2"></i>
                <span className="d-none d-md-inline">Time</span>
                <span className="d-md-none">Time</span>
              </CNavLink>
            </CNavItem>
            <CNavItem className="flex-shrink-0">
              <CNavLink
                active={activeTab === 'notes'}
                onClick={() => setActiveTab('notes')}
                className="fw-semibold px-3 px-md-4 py-2"
              >
                <i className="bi bi-card-text me-1 me-md-2"></i>
                <span className="d-none d-md-inline">Notes</span>
                <span className="d-md-none">Notes</span>
              </CNavLink>
            </CNavItem>
          </CNav>
        </div>

        {/* Tab Content */}
        <CTabContent>
          {/* --- Personal Info --- */}
          <CTabPane visible={activeTab === 'personal'}>
            <CCard className="shadow-sm border-0">
              <CCardBody className="p-3 p-md-4">
                <h5 className="fw-semibold mb-3 text-secondary fs-5">Appointment Details</h5>
                <CRow className="g-3">
                  <CCol xs={12} md={6}>
                    <div className="border-bottom pb-2">
                      <small className="text-muted d-block">Agent Name:</small>
                      <strong>{appointment.agentId?.name || '—'}</strong>
                    </div>
                  </CCol>
                  <CCol xs={12} md={6}>
                    <div className="border-bottom pb-2">
                      <small className="text-muted d-block">Client Name:</small>
                      <strong>{appointment.clientId?.clientName || '—'}</strong>
                    </div>
                  </CCol>
                  <CCol xs={12} md={6}>
                    <div className="border-bottom pb-2">
                      <small className="text-muted d-block">Appointment Type:</small>
                      <strong>{appointment.type || '—'}</strong>
                    </div>
                  </CCol>
                  <CCol xs={12} md={6}>
                    <div className="border-bottom pb-2">
                      <small className="text-muted d-block">Location:</small>
                      <strong>{appointment.location || '—'}</strong>
                    </div>
                  </CCol>
                  <CCol xs={12}>
                    <div className="border-bottom pb-2">
                      <small className="text-muted d-block">Status:</small>
                      <div className="mt-1">
                        <CBadge
                          color={
                            appointment.status === 'Completed'
                              ? 'success'
                              : appointment.status === 'Pending'
                                ? 'warning'
                                : appointment.status === 'Scheduled'
                                  ? 'info'
                                  : 'secondary'
                          }
                          className="px-3 py-2"
                          style={{ fontSize: '0.875rem' }}
                        >
                          {appointment.status || '—'}
                        </CBadge>
                      </div>
                    </div>
                  </CCol>
                </CRow>
              </CCardBody>
            </CCard>
          </CTabPane>

          {/* --- Time --- */}
          <CTabPane visible={activeTab === 'deadline'}>
            <CCard className="shadow-sm border-0">
              <CCardBody className="p-3 p-md-4">
                <h5 className="fw-semibold mb-3 text-secondary fs-5">Appointment Time</h5>
                <CRow className="g-3">
                  <CCol xs={12} md={4}>
                    <div className="border-bottom pb-2">
                      <small className="text-muted d-block">Start Time:</small>
                      <strong>{appointment.startTime || '—'}</strong>
                    </div>
                  </CCol>
                  <CCol xs={12} md={4}>
                    <div className="border-bottom pb-2">
                      <small className="text-muted d-block">End Time:</small>
                      <strong>{appointment.endTime || '—'}</strong>
                    </div>
                  </CCol>
                  <CCol xs={12} md={4}>
                    <div className="border-bottom pb-2">
                      <small className="text-muted d-block">Duration:</small>
                      <strong>{appointment.duration ? formatDuration(appointment.duration) : '—'}</strong>
                    </div>
                  </CCol>
                </CRow>
              </CCardBody>
            </CCard>
          </CTabPane>

          {/* --- Notes --- */}
          <CTabPane visible={activeTab === 'notes'}>
            <CCard className="shadow-sm border-0">
              <CCardBody className="p-3 p-md-4">
                <h5 className="fw-bold mb-3 text-primary fs-5">Notes</h5>
                
                {appointment.notes?.length ? (
                  <div className="border rounded">
                    {appointment.notes.map((note, i) => (
                      <div 
                        key={i} 
                        className={`p-3 ${i !== appointment.notes.length - 1 ? 'border-bottom' : ''}`}
                      >
                        <div className="d-flex align-items-start gap-2">
                          <span className="badge bg-light text-dark rounded-circle d-flex align-items-center justify-content-center" 
                            style={{ width: '24px', height: '24px' }}>
                            {i + 1}
                          </span>
                          <div className="flex-grow-1">
                            {note}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <p className="text-muted mb-0">No notes yet.</p>
                  </div>
                )}
              </CCardBody>
            </CCard>
          </CTabPane>
        </CTabContent>

        {/* Bottom Close Button */}
        <div className="text-end mt-4 pt-2">
          <CButton 
            color="primary" 
            onClick={() => setVisible(false)}
            className="px-4"
          >
            Close
          </CButton>
        </div>
      </CModalBody>
    </CModal>
  )
}

export default AppointmentDetailsPage