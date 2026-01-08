import React from 'react'
import { useState, useEffect } from 'react'
import { 
  CButton, 
  CFormInput, 
  CInputGroup, 
  CInputGroupText, 
  CModal, 
  CModalBody,
  CContainer,
  CRow,
  CCol 
} from '@coreui/react'
import { FaPlusCircle, FaEye } from 'react-icons/fa'
import { cilSearch } from '@coreui/icons'
import AddAppointmentForm from './AddAppointmentForm'
import AppointmentTable from './AppointmentTable'
import CIcon from '@coreui/icons-react'
import { Link, useLocation } from 'react-router-dom'

function AppointmentPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [addVisible, setAddVisible] = useState(false)
  const [refresh, setRefresh] = useState(false)

  // Get location to check for state from dashboard
  const location = useLocation()
  
  // Check if we should open the add modal automatically
  useEffect(() => {
    if (location.state?.openAddModal) {
      setAddVisible(true)
      // Clear the state so modal doesn't reopen on refresh
      window.history.replaceState({}, document.title)
    }
  }, [location])
  
  return (
    <CContainer fluid className="px-3 px-md-4 py-3">
      {/* Header Section - Responsive */}
      <CRow className="mb-3 mb-md-4 align-items-center">
        <CCol xs={12} md={6} className="mb-3 mb-md-0">
          <h2 className="mb-0 fs-3 fs-md-2 ms-3 fw-bold">Appointments List</h2>
        </CCol>
        
        <CCol xs={12} md={6}>
          <CRow className="g-2 align-items-center justify-content-end">
            <CCol xs={12} sm={7} md={7} lg={6} className="mb-2 mb-sm-0">
              <CInputGroup className="w-100">
                <CInputGroupText className="bg-primary text-white">
                  <CIcon icon={cilSearch} />
                </CInputGroupText>
                <CFormInput
                  placeholder="Search Appointments..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="border-start-0"
                />
              </CInputGroup>
            </CCol>
            
            <CCol xs={6} sm={3} md={3} lg={3}>
              <CButton
                color="primary"
                className="d-flex align-items-center justify-content-center gap-1 gap-md-2 w-100"
                onClick={() => setAddVisible(true)}
              >
                <FaPlusCircle size={14} />
                <span className="d-none d-sm-inline">Appointment</span>
                <span className="d-sm-none">Add</span>
              </CButton>
            </CCol>
            
            <CCol xs={6} sm={2} md={2} lg={2}>
              <Link to="/calendar" className="text-decoration-none w-100">
                <CButton
                  color="info"
                  className="d-flex align-items-center justify-content-center gap-1 gap-md-2 text-white w-100"
                >
                  <FaEye size={14} />
                  <span className="d-none d-sm-inline">View</span>
                  <span className="d-sm-none">Calendar</span>
                </CButton>
              </Link>
            </CCol>
          </CRow>
        </CCol>
      </CRow>

      {/* Table Section */}
      <AppointmentTable searchTerm={searchTerm} refresh={refresh}/>

      {/* Add Appointment Modal - Responsive */}
      <CModal 
        visible={addVisible} 
        onClose={() => setAddVisible(false)} 
        size="lg"
        fullscreen="md"
      >
        <CModalBody className="p-3 p-md-4">
          <AddAppointmentForm
            isEditMode={false}
            setVisible={setAddVisible}
            triggerRefresh={() => setRefresh((prev) => !prev)} 
          />
        </CModalBody>
      </CModal>
    </CContainer>
  )
}

export default AppointmentPage