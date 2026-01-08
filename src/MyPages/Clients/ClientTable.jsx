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
} from '@coreui/react'
import { FaEdit, FaTrash, FaEye, FaPen, FaPlusCircle } from 'react-icons/fa'
import Swal from 'sweetalert2'
import DataTable from 'react-data-table-component'
import AddClientForm from './AddClientForm'
import ClientDetailsPage from './ClientDetailsPage'

function ClientTable({ searchTerm, refresh }) {
  const [clients, setClients] = useState([])
  const [loading, setLoading] = useState(true)
  const [visible, setVisible] = useState(false)
  const [selectedClient, setSelectedClient] = useState(null)
  const [detailsVisible, setDetailsVisible] = useState(false)
  const [clientDetails, setClientDetails] = useState(null)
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

  // Mobile responsive columns
  const mobileColumns = [
    {
      name: '#',
      selector: (row, index) => index + 1,
      width: '50px',
      sortable: true,
    },
    {
      name: 'Name',
      selector: (row) => row.clientName,
      sortable: true,
      minwidth: '100px',
      wrap: true,
    },
    {
      name: 'Email',
      selector: (row) => {
        const email = row.clientEmail || '—'
        return email.length > 15 ? email.substring(0, 15) + '...' : email
      },
      sortable: true,
      width: '120px',
    },
    {
      name: 'Actions',
      cell: (row) => (
        <div className="d-flex justify-content-center align-items-center gap-2">
          <FaPen
            title="Edit Client"
            className="text-primary"
            style={{ cursor: 'pointer', fontSize: '0.9rem' }}
            onClick={() => handleEdit(row)}
          />
          <FaEye
            title="View Details"
            className="text-success"
            style={{ cursor: 'pointer', fontSize: '0.9rem' }}
            onClick={() => handleShowDetails(row._id)}
          />
        </div>
      ),
      width: '80px',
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
      selector: (row) => row.clientName,
      sortable: true,
      minwidth: '150px',
    },
    {
      name: 'Email',
      selector: (row) => row.clientEmail,
      sortable: true,
      minwidth: '180px',
    },
    {
      name: 'Number',
      selector: (row) => row.clientNumber,
      minwidth: '130px',
    },
    {
      name: 'Address',
      selector: (row) => {
        const address = row.clientAddress || '—'
        return address.length > 20 ? address.substring(0, 20) + '...' : address
      },
      minwidth: '150px',
    },
    {
      name: 'Policy',
      selector: (row) => row.policyId?.policyName || '—',
      minwidth: '120px',
    },
    {
      name: 'Carrier',
      selector: (row) => row.carrierId?.carrierName || '—',
      minwidth: '120px',
    },
    {
      name: 'Action',
      cell: (row) => (
        <div className="d-flex justify-content-center align-items-center gap-3">
          <FaPen
            title="Edit Client"
            className="text-primary"
            style={{ cursor: 'pointer', fontSize: '1rem' }}
            onClick={() => handleEdit(row)}
          />
          <FaEye
            title="View Details"
            className="text-success"
            style={{ cursor: 'pointer', fontSize: '1rem' }}
            onClick={() => handleShowDetails(row._id)}
          />
        </div>
      ),
      width: '100px',
    },
  ]

  const handleShowDetails = async (clientId) => {
    try {
      const token = localStorage.getItem('token')
      const res = await axios.get(`${API_URL}/client/client-details/${clientId}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      setClientDetails(res.data)
      setDetailsVisible(true)
    } catch (error) {
      console.error('Error fetching client details:', error)
    }
  }

  // Filter clients based on search term
  const filteredClients = clients.filter((client) =>
    [
      client.clientName,
      client.clientEmail,
      client.clientAddress,
      client.clientNumber,
      client.policyId?.policyName,
      client.carrierId?.carrierName,
    ].some((field) => field?.toString().toLowerCase().includes(searchTerm.toLowerCase())),
  )

  // Fetch clients
  const fetchClients = async () => {
    try {
      setLoading(true)
      const token = localStorage.getItem('token')
      const res = await axios.get(`${API_URL}/client/client-table`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      setClients(res.data)
    } catch (err) {
      console.error('Error fetching clients:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchClients()
  }, [refresh])

  // Edit client
  const handleEdit = (client) => {
    setSelectedClient(client)
    setVisible(true)
  }

  // Mobile card view
  const renderMobileCardView = () => (
    <CContainer className="px-0">
      {filteredClients.length === 0 ? (
        <div className="text-center py-5">
          <p className="text-muted">No clients found</p>
        </div>
      ) : (
        filteredClients.map((client, index) => (
          <CCard key={client._id} className="mb-3 shadow-sm">
            <CCardBody>
              <div className="d-flex justify-content-between align-items-start mb-2">
                <div>
                  <small className="text-muted">#{index + 1}</small>
                  <h6 className="mb-1 fw-bold">{client.clientName}</h6>
                </div>
                <div className="d-flex gap-2">
                  <FaPen
                    title="Edit Client"
                    className="text-primary"
                    style={{ cursor: 'pointer', fontSize: '0.9rem' }}
                    onClick={() => handleEdit(client)}
                  />
                  <FaEye
                    title="View Details"
                    className="text-success"
                    style={{ cursor: 'pointer', fontSize: '0.9rem' }}
                    onClick={() => handleShowDetails(client._id)}
                  />
                </div>
              </div> 
              
              <div className="row g-2">
                <div className="col-6">
                  <small className="text-muted">Email</small>
                  <p className="mb-1 small">{client.clientEmail || '—'}</p>
                </div>
                <div className="col-6">
                  <small className="text-muted">Phone</small>
                  <p className="mb-1 small">{client.clientNumber || '—'}</p>
                </div>
                <div className="col-12">
                  <small className="text-muted">Address</small>
                  <p className="mb-1 small">{client.clientAddress || '—'}</p>
                </div>
                <div className="col-6">
                  <small className="text-muted">Policy</small>
                  <p className="mb-1 small">{client.policyId?.policyName || '—'}</p>
                </div>
                <div className="col-6">
                  <small className="text-muted">Carrier</small>
                  <p className="mb-1 small">{client.carrierId?.carrierName || '—'}</p>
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
                data={filteredClients}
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
                    <p className="text-muted">No clients found</p>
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

      {/* Client Details Modal */}
      <ClientDetailsPage
        visible={detailsVisible}
        setVisible={setDetailsVisible}
        clientDetails={clientDetails}
      />

      {/* EDIT CLIENT MODAL - Responsive */}
      <CModal 
        visible={visible} 
        onClose={() => setVisible(false)} 
        size="lg"
        fullscreen={isMobile ? true : undefined}
        scrollable={isMobile}
      >
        {isMobile && (
          <CModalHeader closeButton>
            <CModalTitle>Edit Client</CModalTitle>
          </CModalHeader>
        )}
        <CModalBody className={isMobile ? 'p-3' : ''}>
          <AddClientForm
            existingClient={selectedClient}
            isEditMode={true}
            fetchClients={fetchClients}
            setVisible={setVisible}
            isMobile={isMobile}
          />
        </CModalBody>
      </CModal>
    </>
  )
}

export default ClientTable