import React, { useState, useEffect } from 'react'
import ClientTable from './ClientTable'
import {
  CButton,
  CFormInput,
  CInputGroup,
  CInputGroupText,
  CModal,
  CModalBody,
  CRow,
  CCol,
} from '@coreui/react'
import { Link, useLocation } from 'react-router-dom'
import { FaPlusCircle } from 'react-icons/fa'
import { cilSearch } from '@coreui/icons'
import CIcon from '@coreui/icons-react' 
import AddClientForm from './AddClientForm'

function ClientPage() {
  const [searchTerm, setSearchTerm] = useState('')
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
    <div className="container-fluid px-0 px-md-3">
      {/* Responsive Header */}
      <CRow className="mb-3 align-items-center">
        <CCol xs={12} md={6} className="mb-3 mb-md-0">
          <h2 className="mb-0 h4 ms-3 h3-md">Client List</h2>
        </CCol>
         
        <CCol xs={12} md={6}>
          <CRow className="g-2 align-items-center">
            <CCol xs={8} sm={9} md={8} lg={9}>
              <CInputGroup>
                <CInputGroupText className="bg-primary text-white">
                  <CIcon icon={cilSearch} />
                </CInputGroupText>
                <CFormInput
                  placeholder="Search clients..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="border-start-0"
                />
              </CInputGroup>
            </CCol>
            
            <CCol xs={4} sm={3} md={4} lg={3}>
              <CButton
                color="primary"
                className=" d-flex align-items-center justify-content-center gap-2 text-nowrap py-2"
                onClick={() => setAddVisible(true)}
                    style={{ width: '100px' }}
              >
                   <FaPlusCircle size={14} />
                                <span className="d-none d-sm-inline">Client</span>
                                <span className="d-sm-none">Add</span>
              </CButton>
            </CCol>
          </CRow>
        </CCol>
      </CRow>

      {/* Client Table */}
      <div className="mt-4">
        <ClientTable searchTerm={searchTerm} refresh={refresh} />
      </div>

      {/* Add Client Modal - Responsive */}
      <CModal 
        visible={addVisible} 
        onClose={() => setAddVisible(false)} 
        size="lg"
        fullscreen="md"
        scrollable
      >
        <CModalBody className="p-3 p-md-4">
          <AddClientForm
            isEditMode={false}
            setVisible={setAddVisible}
            triggerRefresh={() => setRefresh((prev) => !prev)}
          />
        </CModalBody>
      </CModal>
    </div>
  )
}

export default ClientPage