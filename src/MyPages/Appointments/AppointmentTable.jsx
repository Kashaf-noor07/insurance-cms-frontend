import React, { useEffect, useState } from 'react'
import axios from 'axios'
import DataTable from 'react-data-table-component'
import { 
  CSpinner, 
  CModal, 
  CModalBody, 
  CContainer,
  CRow,
  CCol,
  CCard,
  CCardBody,
  CModalHeader,
  CModalTitle
} from '@coreui/react'
import { FaEdit, FaEye, FaPen } from 'react-icons/fa'
import AddAppointmentForm from './AddAppointmentForm'
import AppointmentDetailsPage from "./AppointmentDetailsPage"
import StatusUpdateModal from './StatusUpdateModal'

function AppointmentTable({ searchTerm, refresh }) {
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [visible, setVisible] = useState(false)
  const [detailsVisible, setDetailsVisible] = useState(false)
  const [selectedAppointment, setSelectedAppointment] = useState(null)
  const [appointmentDetails, setAppointmentDetails] = useState(null)
  const [statusModalVisible, setStatusModalVisible] = useState(false)
  const [selectedForStatus, setSelectedForStatus] = useState(null)
  const [isMobile, setIsMobile] = useState(false)

  const API_URL = import.meta.env.VITE_API_URL

  // Detect screen size
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768)
    }
    
    checkMobile()
    window.addEventListener('resize', checkMobile)
    
    return () => {
      window.removeEventListener('resize', checkMobile)
    }
  }, [])

  // Responsive custom styles
  const customStyles = {
    table: { 
      style: { 
        border: '1px solid #dee2e6',
        minwidth: isMobile ? '100%' : 'auto',
      } 
    },
    headRow: { 
      style: { 
        borderBottom: '2px solid #dee2e6',
        fontSize: isMobile ? '12px' : '14px',
      } 
    },
    headCells: {
      style: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        fontWeight: '600',
        borderRight: '1px solid #dee2e6',
        fontSize: isMobile ? '11px' : '13px',
        padding: isMobile ? '8px 4px' : '12px 8px',
        whiteSpace: isMobile ? 'normal' : 'nowrap',
      },
    },
    rows: { 
      style: { 
        borderBottom: '1px solid #dee2e6',
        fontSize: isMobile ? '12px' : '14px',
      } 
    },
    cells: {
      style: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        borderRight: '1px solid #dee2e6',
        padding: isMobile ? '8px 4px' : '12px 8px',
        fontSize: isMobile ? '11px' : '13px',
      },
    },
  }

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

  // Mobile columns
  const mobileColumns = [
    {
      name: '#',
      selector: (row, idx) => idx + 1,
      width: '40px',
    },
    {
      name: 'Appointment',
      selector: (row) => row.appointmentName || '—',
      sortable: true,
      minwidth: '120px',
      wrap: true,
      cell: (row) => (
        <div className="d-flex flex-column">
          <strong className="text-truncate" style={{ maxWidth: '100px' }}>
            {row.appointmentName || '—'}
          </strong>
          <small className="text-muted">{row.startTime}</small>
        </div>
      ),
    },
    {
      name: 'Client',
      selector: (row) => row.clientId?.clientName || '—',
      minwidth: '80px',
      wrap: true,
    },
    {
      name: 'Status',
      cell: (row) => (
        <span
          className={`badge px-2 py-1 ${
            row.status === "Pending"
              ? "bg-warning text-white"
              : row.status === "Completed"
              ? "bg-success"
              : row.status === "Scheduled"
              ? "bg-info"
              : row.status === "Canceled"
              ? "bg-danger"
              : "bg-danger"
          }`}
          style={{ fontSize: '0.7rem' }}
        >
          {row.status}
        </span>
      ),
      width: '70px',
    },
    {
      name: 'Actions',
      cell: (row) => (
        <div className="d-flex justify-content-center align-items-center gap-1">
          <FaEdit
            title="Update Status"
            className="text-info"
            style={{ cursor: "pointer", fontSize: "0.8rem" }}
            onClick={() => openStatusModal(row)}
          />
          <FaEye
            title="View Details"
            className="text-success"
            style={{ cursor: "pointer", fontSize: "0.8rem" }}
            onClick={() => handleShowDetails(row._id)}
          />
        </div>
      ),
      width: '60px',
    },
  ]

  // Desktop columns
  const desktopColumns = [
    {
      name: '#',
      selector: (row, idx) => idx + 1,
      width: '70px',
    },
    {
      name: 'Appointment',
      selector: (row) => row.appointmentName || '—',
      sortable: true,
      minwidth: '150px',
    },
    {
      name: 'Client',
      selector: (row) => row.clientId?.clientName || '—',
      sortable: true,
      minwidth: '120px',
    },
    {
      name: 'Agent',
      selector: (row) => row.agentId?.name || '—',
      sortable: true,
      minwidth: '120px',
    },
    {
      name: 'Start Time',
      selector: (row) => row.startTime,
      sortable: true,
      minwidth: '100px',
    },
   {
    name: 'Duration',
    selector: (row) => row.duration ? formatDuration(row.duration) : '—',
    sortable: true,
    minwidth: '100px',
  },
    {
      name: 'Status',
      selector: (row) => row.status,
      cell: (row) => (
        <span
          className={`badge px-2 py-1 ${
            row.status === "Pending"
              ? "bg-warning text-white"
              : row.status === "Completed"
              ? "bg-success"
              : row.status === "Scheduled"
              ? "bg-info"
              : row.status === "Canceled"
              ? "bg-danger"
              : "bg-danger"
          }`}
        >
          {row.status}
        </span>
      ),
      minwidth: '100px',
    },
    {
      name: 'Action',
      cell: (row) => (
        <div className="d-flex justify-content-center align-items-center gap-3">
          <FaEdit
            title="Update Status"
            className="text-info"
            style={{ cursor: "pointer", fontSize: "1rem" }}
            onClick={() => openStatusModal(row)}
          />
          <FaPen
            title="Edit Appointment"
            className="text-primary"
            style={{ cursor: "pointer", fontSize: "1rem" }}
            onClick={() => handleEdit(row)}
          />
          <FaEye
            title="View Details"
            className="text-success"
            style={{ cursor: "pointer", fontSize: "1rem" }}
            onClick={() => handleShowDetails(row._id)}
          />
        </div>
      ),
      width: '120px',
    },
  ]

  // Fetch appointments
  const fetchAppointments = async () => {
    try {
      setLoading(true)
      const token = localStorage.getItem('token')

      const res = await axios.get(`${API_URL}/appointment/appointment-table`, {
        headers: { Authorization: `Bearer ${token}` },
      })

      setAppointments(res.data.appointments)
    } catch (err) {
      console.error('Error fetching appointments:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAppointments()
  }, [refresh])

  // Filter appointments based on search term
  const filteredAppointments = appointments.filter((item) =>
    [
      item.clientId?.name,
      item.agentId?.name,
      item.date,
      item.time,
      item.status,
    ].some((f) => f?.toString().toLowerCase().includes(searchTerm.toLowerCase())),
  )
  
  // Open edit appointment modal
  const handleEdit = (row) => {
    setSelectedAppointment(row)
    setVisible(true)
  }
  
  // Open status modal
  const openStatusModal = (row) => {
    setSelectedForStatus(row)
    setStatusModalVisible(true)
  }

  // View details
  const handleShowDetails = async (id) => {
    try {
      const token = localStorage.getItem('token')

      const res = await axios.get(`${API_URL}/appointment/appointment-details/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      })

      setAppointmentDetails(res.data)
      setDetailsVisible(true)
    } catch (error) {
      console.error('Error fetching appointment details:', error)
    }
  }

  // Mobile card view
  const renderMobileCardView = () => (
    <CContainer className="px-0">
      {filteredAppointments.length === 0 ? (
        <div className="text-center py-5">
          <p className="text-muted">No appointments found</p>
        </div>
      ) : (
        filteredAppointments.map((appointment, index) => (
          <CCard key={appointment._id} className="mb-3 shadow-sm">
            <CCardBody className="p-3">
              <div className="d-flex justify-content-between align-items-start mb-2">
                <div>
                  <small className="text-muted">#{index + 1}</small>
                  <h6 className="mb-1 fw-bold">{appointment.appointmentName || 'Appointment'}</h6>
                </div>
                <div className="d-flex gap-1">
                  <FaEdit
                    title="Update Status"
                    className="text-info"
                    style={{ cursor: "pointer", fontSize: "0.8rem" }}
                    onClick={() => openStatusModal(appointment)}
                  />
                  <FaPen
                    title="Edit Appointment"
                    className="text-primary"
                    style={{ cursor: "pointer", fontSize: "0.8rem" }}
                    onClick={() => handleEdit(appointment)}
                  />
                  <FaEye
                    title="View Details"
                    className="text-success"
                    style={{ cursor: "pointer", fontSize: "0.8rem" }}
                    onClick={() => handleShowDetails(appointment._id)}
                  />
                </div>
              </div>
              
              <div className="row g-2">
                <div className="col-6">
                  <small className="text-muted">Client</small>
                  <p className="mb-1 small">{appointment.clientId?.clientName || '—'}</p>
                </div>
                <div className="col-6">
                  <small className="text-muted">Agent</small>
                  <p className="mb-1 small">{appointment.agentId?.name || '—'}</p>
                </div>
                <div className="col-6">
                  <small className="text-muted">Time</small>
                  <p className="mb-1 small">{appointment.startTime}min</p>
                </div>
              <div className="col-6">
  <small className="text-muted">Duration</small>
  <p className="mb-1 small">{appointment.duration ? formatDuration(appointment.duration) : '—'}</p>
</div>
                <div className="col-12">
                  <small className="text-muted">Status</small>
                  <div className="mt-1">
                    <span
                      className={`badge px-2 py-1 ${
                        appointment.status === "Pending"
                          ? "bg-warning text-white"
                          : appointment.status === "Completed"
                          ? "bg-success"
                          : appointment.status === "Scheduled"
                          ? "bg-info"
                          : appointment.status === "Canceled"
                          ? "bg-danger"
                          : "bg-danger"
                      }`}
                      style={{ fontSize: '0.75rem' }}
                    >
                      {appointment.status}
                    </span>
                  </div>
                </div>
              </div>
            </CCardBody>
          </CCard>
        ))
      )}
    </CContainer>
  )

  return (
    <>
      {loading ? (
        <div className="d-flex justify-content-center align-items-center py-5">
          <CSpinner color="primary" variant="grow" />
        </div>
      ) : (
        <CContainer fluid className="px-0 px-md-3">
          {/* Desktop Table View */}
          <div className="d-none d-md-block">
            <div className="table-responsive shadow-sm border rounded">
              <DataTable
                columns={desktopColumns}
                data={filteredAppointments}
                customStyles={customStyles}
                pagination
                paginationPerPage={10}
                paginationRowsPerPageOptions={[10, 20, 30]}
                highlightOnHover
                striped
                responsive
                persistTableHead
                noDataComponent={
                  <div className="text-center py-5">
                    <p className="text-muted">No appointments found</p>
                  </div>
                }
              />
            </div>
          </div>

          {/* Mobile Card View */}
          <div className="d-md-none">
            {renderMobileCardView()}
          </div>
        </CContainer>
      )}

      {/* View Details Modal */}
      <AppointmentDetailsPage
        visible={detailsVisible}
        setVisible={setDetailsVisible}
        appointmentDetails={appointmentDetails}
      />

      {/* Edit Appointment Modal - Responsive */}
      <CModal 
        visible={visible} 
        onClose={() => setVisible(false)} 
        size="lg"
        fullscreen={isMobile ? true : undefined}
        scrollable={isMobile}
      >
        {isMobile && (
          <CModalHeader closeButton>
            <CModalTitle>Edit Appointment</CModalTitle>
          </CModalHeader>
        )}
        <CModalBody className={isMobile ? 'p-3' : ''}>
          <AddAppointmentForm
            existingAppointment={selectedAppointment}
            isEditMode={true}
            fetchAppointments={fetchAppointments}
            setVisible={setVisible}
          />
        </CModalBody>
      </CModal>

      {/* Status Modal */}
      <StatusUpdateModal
        visible={statusModalVisible}
        setVisible={setStatusModalVisible}
        appointment={selectedForStatus}
        refresh={fetchAppointments}
      />
    </>
  )
}

export default AppointmentTable