import React, { useState } from 'react'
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
import SuspendedTable from  './SuspendedTable'

function SuspendedPage() {
  const [searchTerm, setSearchTerm] = useState('')

  return (
    <CContainer fluid className="px-3 px-md-4 py-3">
      {/* Header Section - Responsive */}
      <CRow className="mb-3 mb-md-4 align-items-center">
        <CCol xs={12} md={6} className="mb-3 mb-md-0">
          <h2 className="mb-0 fs-3 fs-md-2 ms-3 fw-bold">Suspended Agents</h2>
        </CCol>
        
        <CCol xs={12} md={6}>
          <CRow className="g-2 align-items-center justify-content-end">
            <CCol xs={12} sm={12} md={8} lg={6}>
              <CInputGroup className="w-100">
                <CInputGroupText className="bg-white">
                  <CIcon icon={cilSearch} />
                </CInputGroupText>
                <CFormInput
                  placeholder="Search Agents..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="border-start-0"
                />
              </CInputGroup>
            </CCol>
          </CRow>
        </CCol>
      </CRow>

      {/* Table Section */}
      <SuspendedTable searchTerm={searchTerm} />
    </CContainer>
  )
}

export default SuspendedPage