import React, { useEffect, useState } from 'react'
import axios from 'axios'
import {
  CButton,
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CSpinner,
  CFormSwitch,
  CContainer,
  CRow,
  CCol,
  CCard,
  CCardBody,
  CBadge,
} from '@coreui/react'
import { FaEdit, FaTrash, FaEye, FaPen } from 'react-icons/fa'
import Swal from 'sweetalert2'
import DataTable from 'react-data-table-component'

function SuspendedTable({ searchTerm, refresh }) {
  const [suspendedAgents, setSuspendedAgents] = useState([])
  const [loading, setLoading] = useState(true)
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

  const customStyles = {
    table: {
      style: {
        border: '1px solid #dee2e6',
        minwidth: isMobile ? '100%' : 'auto',
      },
    },
    headRow: {
      style: {
        borderBottom: '2px solid #dee2e6',
        fontSize: isMobile ? '12px' : '14px',
      },
    },
    headCells: {
      style: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        borderRight: '1px solid #dee2e6',
        fontWeight: '600',
        fontSize: isMobile ? '11px' : '13px',
        padding: isMobile ? '8px 4px' : '12px 8px',
        whiteSpace: isMobile ? 'normal' : 'nowrap',
      },
    },
    rows: {
      style: {
        borderBottom: '1px solid #dee2e6',
        fontSize: isMobile ? '12px' : '14px',
      },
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

  // Mobile columns
  const mobileColumns = [
    {
      name: '#',
      selector: (row, index) => index + 1,
      width: '40px',
    },
    {
      name: 'Agent',
      selector: (row) => row.name,
      sortable: true,
      minwidth: '100px',
      wrap: true,
      cell: (row) => (
        <div className="d-flex flex-column">
          <strong className="text-truncate" style={{ maxWidth: '120px' }}>
            {row.name}
          </strong>
          <small className="text-muted">{row.email}</small>
        </div>
      ),
    },
    {
      name: 'Status',
      cell: (row) => (
        <CBadge 
          color={
            row.status === "Suspended" ? "warning" :
            row.status === "Pending" ? "info" :
            row.status === "Approved" ? "success" : "danger"
          }
          style={{ fontSize: '0.7rem' }}
        >
          {row.status}
        </CBadge>
      ),
      width: '70px',
    },
    {
      name: 'Approve',
      cell: (row) => (
        <div className="d-flex flex-column align-items-center">
          <CFormSwitch
            size="sm"
            color="success"
            checked={row.isUserActive}
            onChange={() => handleToggleStatus(row._id, row.status)}
          />
          <small className="text-muted">
            {row.isUserActive ? 'Active' : 'Suspended'}
          </small>
        </div>
      ),
      width: '70px',
    },
  ]

  // Desktop columns
  const desktopColumns = [
    {
      name: '#',
      selector: (row, index) => index + 1,
      width: '70px',
      sortable: true,
    },
    {
      name: 'Name',
      selector: (row) => row.name,
      sortable: true,
      minwidth: '150px',
    },
    {
      name: 'Email',
      selector: (row) => row.email,
      sortable: true,
      minwidth: '200px',
    },
    {
      name: 'Number',
      selector: (row) => row.pnum || '—',
      minwidth: '130px',
    },
    {
      name: "Status",
      selector: (row) => row.status,
      cell: (row) => (
        <CBadge 
          color={
            row.status === "Suspended" ? "warning" :
            row.status === "Pending" ? "info" :
            row.status === "Approved" ? "success" : "danger"
          }
        >
          {row.status}
        </CBadge>
      ),
      minwidth: '100px',
    },
    {
      name: 'Approve Agent',
      cell: (row) => (
        <div className="d-flex align-items-center justify-content-center gap-2">
          <CFormSwitch
            color="success"
            checked={row.isUserActive}
            onChange={() => handleToggleStatus(row._id, row.status)}
            id={`toggle-${row._id}`}
          />
          <span className="small text-muted">
            {row.isUserActive ? 'Active' : 'Suspended'}
          </span>
        </div>
      ),
      minwidth: '120px',
    },
  ]

  const filteredAgents = (suspendedAgents || []).filter((agent) =>
    [agent.name, agent.email].some((field) => 
      field?.toString().toLowerCase().includes(searchTerm.toLowerCase())
    ),
  )

  const handleToggleStatus = async (agentId, currentStatus) => {
    try {
      const newStatus = currentStatus === 'Suspended'
      const token = localStorage.getItem('token')
      
      const response = await axios.patch(
        `${API_URL}/auth/toggle-agent-active/${agentId}`,
        { isUserActive: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      )

      if (response.data.success) {
        Swal.fire({
          toast: true,
          position: 'top-end',
          icon: 'success',
          title: 'Agent Approved successfully!',
          showConfirmButton: false,
          timer: 3000,
          timerProgressBar: true,
        })

        fetchSuspendedAgents()
        if (refresh) refresh()
      }
    } catch (err) {
      console.error('Error toggling agent status:', err)
      Swal.fire({
        title: 'Error!',
        text: err.response?.data?.error || 'Failed to update agent status',
        icon: 'error',
        confirmButtonText: 'OK'
      })
    }
  }

  const fetchSuspendedAgents = async () => {
    try {
      setLoading(true)
      const token = localStorage.getItem('token')
      const res = await axios.get(`${API_URL}/auth/suspended-agents`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      setSuspendedAgents(res.data.data || [])
    } catch (err) {
      console.error('Error fetching agents:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSuspendedAgents()
  }, [refresh])

  // Mobile card view
  const renderMobileCardView = () => (
    <CContainer className="px-0">
      {filteredAgents.length === 0 ? (
        <div className="text-center py-5">
          <p className="text-muted">No suspended agents found</p>
        </div>
      ) : (
        filteredAgents.map((agent, index) => (
          <CCard key={agent._id} className="mb-3 shadow-sm">
            <CCardBody className="p-3">
              <div className="d-flex justify-content-between align-items-start mb-2">
                <div>
                  <h6 className="mb-1 fw-bold">{agent.name}</h6>
                  <small className="text-muted">#{index + 1}</small>
                </div>
                <div className="d-flex align-items-center gap-1">
                  <CBadge 
                    color={
                      agent.status === "Suspended" ? "warning" :
                      agent.status === "Pending" ? "info" :
                      agent.status === "Approved" ? "success" : "danger"
                    }
                    style={{ fontSize: '0.7rem' }}
                  >
                    {agent.status}
                  </CBadge>
                </div>
              </div>
              
              <div className="row g-2">
                <div className="col-12">
                  <small className="text-muted">Email</small>
                  <p className="mb-1 small">{agent.email}</p>
                </div>
                <div className="col-6">
                  <small className="text-muted">Phone</small>
                  <p className="mb-1 small">{agent.pnum || '—'}</p>
                </div>
                <div className="col-6">
                  <small className="text-muted">Approve</small>
                  <div className="d-flex align-items-center gap-2">
                    <CFormSwitch
                      size="sm"
                      color="success"
                      checked={agent.isUserActive}
                      onChange={() => handleToggleStatus(agent._id, agent.status)}
                    />
                    <span className="small">
                      {agent.isUserActive ? 'Active' : 'Suspended'}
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
                data={filteredAgents}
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
                    <p className="text-muted">No suspended agents found</p>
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
    </>
  )
}

export default SuspendedTable