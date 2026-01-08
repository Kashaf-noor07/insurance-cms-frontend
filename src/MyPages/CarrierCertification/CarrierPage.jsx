import React, { useState } from 'react'
import CarrierTable from './CarrierTable'
import {
  CButton,
  CFormInput,
  CInputGroup,
  CInputGroupText,
  CModal,
  CModalBody,
  CContainer,
  CRow,
  CCol,
} from '@coreui/react'
import { Link } from 'react-router-dom'
import { FaPlusCircle } from 'react-icons/fa'
import { cilSearch } from '@coreui/icons'
import CIcon from '@coreui/icons-react'
import AddCarrierForm from './AddCarrierForm'

function CarrierPage() {
  const [searchTerm, setSearchTerm] = useState('')
  const [addVisible, setAddVisible] = useState(false)
  const [refresh, setRefresh] = useState(false)
  
  return (
    <CContainer fluid className="px-3 px-md-4 py-3">
      {/* Header Section - Responsive */}
      <CRow className="mb-3 mb-md-4 align-items-center">
        <CCol xs={12} md={6} className="mb-3 mb-md-0">
          <h2 className="mb-0 fs-3 fs-md-2 fw-bold">Carrier List</h2>
        </CCol>
        
        <CCol xs={12} md={6}>
          <CRow className="g-2 align-items-center justify-content-end">
            <CCol xs={8} sm={7} md={8} lg={7}>
              <CInputGroup className="w-100">
                <CInputGroupText className="bg-primary text-white">
                  <CIcon icon={cilSearch} />
                </CInputGroupText>
                <CFormInput
                  placeholder="Search Carrier..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="border-start-0"
                />
              </CInputGroup>
            </CCol>
            
            <CCol xs={4} sm={5} md={4} lg={3}>
              <CButton
                color="primary"
                className="d-flex align-items-center justify-content-center gap-1 gap-md-2 w-100"
                onClick={() => setAddVisible(true)}
              >
                <FaPlusCircle size={14} />
                <span className="d-none d-sm-inline">Carrier</span>
                <span className="d-sm-none">Add</span>
              </CButton>
            </CCol>
          </CRow>
        </CCol>
      </CRow>

      {/* Table Section */}
      <CarrierTable searchTerm={searchTerm} refresh={refresh} />

      {/* Add Carrier Modal - Responsive */}
      <CModal 
        visible={addVisible} 
        onClose={() => setAddVisible(false)} 
        size="lg"
        fullscreen="md"
      >
        <CModalBody className="p-3 p-md-4">
          <AddCarrierForm
            isEditMode={false}
            setVisible={setAddVisible}
            triggerRefresh={() => setRefresh((prev) => !prev)}
          />
        </CModalBody>
      </CModal>
    </CContainer>
  )
}

export default CarrierPage