import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { 
  CButton, 
  CModal, 
  CModalBody, 
  CSpinner, 
  CContainer, 
  CRow, 
  CCol, 
  CCard, 
  CCardBody,
  CModalHeader,
  CModalTitle
} from '@coreui/react'
import { FaEye, FaPen } from 'react-icons/fa'
import DataTable from 'react-data-table-component'
import Swal from 'sweetalert2'
import AddCarrierForm from './AddCarrierForm'

function CarrierTable({ searchTerm, refresh }) {
  const [carriers, setCarriers] = useState([])
  const [loading, setLoading] = useState(true)
  const [visible, setVisible] = useState(false)
  const [selectedCarrier, setSelectedCarrier] = useState(null)
  const [detailsVisible, setDetailsVisible] = useState(false)
  const [carrierDetails, setCarrierDetails] = useState(null)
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

  // Mobile columns
  const mobileColumns = [
    {
      name: '#',
      selector: (row, index) => index + 1,
      width: '50px',
    },
    {
      name: 'Carrier',
      selector: (row) => row.carrierName,
      sortable: true,
      minwidth: '100px',
      wrap: true,
      cell: (row) => (
        <div className="d-flex flex-column">
          <strong className="text-truncate" style={{ maxWidth: '120px' }}>
            {row.carrierName}
          </strong>
          <small className="text-muted">{row.phone || 'No phone'}</small>
        </div>
      ),
    },
    {
      name: 'Link',
      cell: (row) => (
        <div className="text-center">
          {row.portalLink ? (
            <a 
              href={row.portalLink} 
              target="_blank" 
              rel="noreferrer"
              className="btn btn-sm btn-outline-primary"
              style={{ fontSize: '0.75rem', padding: '2px 8px' }}
            >
              Open
            </a>
          ) : (
            <span className="text-muted small">No link</span>
          )}
        </div>
      ),
      width: '70px',
    },
    {
      name: 'Actions',
      cell: (row) => (
        <div className="d-flex justify-content-center align-items-center gap-2">
          <FaPen
            title="Edit Carrier"
            className="text-primary"
            style={{ cursor: 'pointer', fontSize: '0.9rem' }}
            onClick={() => handleEdit(row)}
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
      selector: (row, index) => index + 1,
      width: '70px',
    },
    {
      name: 'Carrier Name',
      selector: (row) => row.carrierName,
      sortable: true,
      minwidth: '150px',
    },
    {
      name: 'Phone Number',
      selector: (row) => row.phone || '—',
      minwidth: '130px',
    },
    {
      name: 'Portal Link',
      selector: (row) => row.portalLink || '—',
      cell: (row) => (
        row.portalLink ? (
          <a 
            href={row.portalLink} 
            target="_blank" 
            rel="noreferrer"
            className="text-decoration-none"
          >
            Open Link
          </a>
        ) : (
          <span className="text-muted">—</span>
        )
      ),
      minwidth: '120px',
    },
    {
      name: 'Actions',
      cell: (row) => (
        <div className="d-flex justify-content-center align-items-center gap-3">
          <FaPen
            title="Edit Carrier"
            className="text-primary"
            style={{ cursor: 'pointer', fontSize: '1rem' }}
            onClick={() => handleEdit(row)}
          />
        </div>
      ),
      width: '80px',
    },
  ]

  const handleShowDetails = async (id) => {
    try {
      const token = localStorage.getItem('token')
      const res = await axios.get(`${API_URL}/carrier/carrier-details/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      setCarrierDetails(res.data)
      setDetailsVisible(true)
    } catch (err) {
      console.error('Error fetching carrier details:', err)
    }
  }

  const fetchCarriers = async () => {
    try {
      setLoading(true)
      const token = localStorage.getItem('token')

      const res = await axios.get(`${API_URL}/carrier/carrier-table`, {
        headers: { Authorization: `Bearer ${token}` },
      })

      setCarriers(res.data)
    } catch (err) {
      console.error('Error fetching carriers:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCarriers()
  }, [refresh])

  const filteredCarriers = carriers.filter((c) =>
    [
      c.carrierName,
      c.phone,
      c.portalLink,
    ].some((value) => value?.toString().toLowerCase().includes(searchTerm.toLowerCase())),
  )

  const handleEdit = (carrier) => {
    setSelectedCarrier(carrier)
    setVisible(true)
  }

  // Mobile card view
  const renderMobileCardView = () => (
    <CContainer className="px-0">
      {filteredCarriers.length === 0 ? (
        <div className="text-center py-5">
          <p className="text-muted">No carriers found</p>
        </div>
      ) : (
        filteredCarriers.map((carrier, index) => (
          <CCard key={carrier._id} className="mb-3 shadow-sm">
            <CCardBody className="p-3">
              <div className="d-flex justify-content-between align-items-start mb-2">
                <div>
                   <small className="text-muted">#{index + 1}</small>
                  <h6 className="mb-1 fw-bold">{carrier.carrierName}</h6>
                 
                </div>
                <div className="d-flex gap-2">
                  <FaPen
                    title="Edit Carrier"
                    className="text-primary"
                    style={{ cursor: 'pointer', fontSize: '0.9rem' }}
                    onClick={() => handleEdit(carrier)}
                  />
                </div>
              </div>
              
              <div className="row g-2">
                <div className="col-6">
                  <small className="text-muted">Phone</small>
                  <p className="mb-1 small">{carrier.phone || '—'}</p>
                </div>
                <div className="col-6">
                  <small className="text-muted">Portal Link</small>
                  <div className="mb-1">
                    {carrier.portalLink ? (
                      <a
                        href={carrier.portalLink}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-sm btn-outline-primary w-100"
                        style={{ fontSize: '0.75rem', padding: '2px 8px' }}
                      >
                        Open Link
                      </a>
                    ) : (
                      <span className="text-muted small">No link</span>
                    )}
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
                data={filteredCarriers}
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
                    <p className="text-muted">No carriers found</p>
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

      {/* Edit Carrier Modal - Responsive */}
      <CModal 
        visible={visible} 
        onClose={() => setVisible(false)} 
        size="lg"
        fullscreen={isMobile ? true : undefined}
        scrollable={isMobile}
      >
        {isMobile && (
          <CModalHeader closeButton>
            <CModalTitle>Edit Carrier</CModalTitle>
          </CModalHeader>
        )}
        <CModalBody className={isMobile ? 'p-3' : ''}>
          <AddCarrierForm
            existingCarrier={selectedCarrier}
            isEditMode={true}
            fetchCarriers={fetchCarriers}
            setVisible={setVisible}
          />
        </CModalBody>
      </CModal>
    </>
  )
}

export default CarrierTable