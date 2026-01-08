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
  CTable,
  CTableHead,
  CTableRow,
  CTableHeaderCell,
  CTableBody,
  CTableDataCell,
} from '@coreui/react'
import { AiOutlineClose } from 'react-icons/ai'

function ClientDetailsPage({ visible, setVisible, clientDetails }) {
  const [activeTab, setActiveTab] = useState('personal')

  if (!clientDetails) return null

  const { client } = clientDetails

  return (
    <CModal
      visible={visible}
      onClose={() => setVisible(false)}
      size="lg"
      fullscreen="md"
      className="client-details-modal"
    >
      <div
        className="position-relative text-white"
        style={{
          background: 'linear-gradient( #3e4449ff, #979797ff, #fafafaff)',
        }}
      >
        {/* --- Close (X) Button --- */}
        <CButton
          className="position-absolute top-0 end-0 m-3 text-white"
          onClick={() => setVisible(false)}
          style={{
            border: 'none',
          }}
        >
          <AiOutlineClose size={20} />
        </CButton>

        {/* --- Header Content --- */}
        <div className="p-3 p-md-4 d-flex align-items-center gap-3">
          <img
            src="https://seasonedmeal.reshortai.com/admin/assets/images/users/dummy.jpg"
            alt="client"
            className="rounded-circle border border-3 border-white"
            style={{ width: '70px', height: '70px', objectFit: 'cover' }}
          />
          <div className="flex-grow-1">
            <h4 className="mb-0 fw-bold text-white fs-5 fs-md-4">{client.clientName}</h4>
            <p className="mb-0 text-white small text-truncate">{client.clientEmail}</p>
          </div>
        </div>
      </div>

      {/* ✅ Modal Body */}
      <CModalBody className="p-3 p-md-4">
        {/* Tabs Navigation - Responsive */}
        <div className="border-bottom mb-3">
          <CNav variant="pills" role="tablist" className="d-flex flex-nowrap overflow-auto">
            <CNavItem className="flex-shrink-0">
              <CNavLink
                active={activeTab === 'personal'}
                onClick={() => setActiveTab('personal')}
                className="fw-semibold px-3 px-md-4 py-2"
              >
                <i className="bi bi-person-lines-fill me-1 me-md-2"></i>
                <span className="d-none d-md-inline">Client Details</span>
                <span className="d-md-none">Client</span>
              </CNavLink>
            </CNavItem>
            <CNavItem className="flex-shrink-0">
              <CNavLink
                active={activeTab === 'policy'}
                onClick={() => setActiveTab('policy')}
                className="fw-semibold px-3 px-md-4 py-2"
              >
                <i className="bi bi-geo-alt-fill me-1 me-md-2"></i>
                <span className="d-none d-md-inline">Policy Details</span>
                <span className="d-md-none">Policy</span>
              </CNavLink>
            </CNavItem>
            <CNavItem className="flex-shrink-0">
              <CNavLink
                active={activeTab === 'carrier'}
                onClick={() => setActiveTab('carrier')}
                className="fw-semibold px-3 px-md-4 py-2"
              >
                <i className="bi bi-geo-alt-fill me-1 me-md-2"></i>
                <span className="d-none d-md-inline">Carrier Details</span>
                <span className="d-md-none">Carrier</span>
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
                <h5 className="fw-semibold mb-3 text-secondary fs-5">Client Information</h5>
                <CRow className="g-3">
                  <CCol xs={12} md={6}>
                    <div className="border-bottom pb-2">
                      <small className="text-muted d-block">Full Name:</small>
                      <strong>{client.clientName}</strong>
                    </div>
                  </CCol>
                  <CCol xs={12} md={6}>
                    <div className="border-bottom pb-2">
                      <small className="text-muted d-block">Email:</small>
                      <strong>{client.clientEmail}</strong>
                    </div>
                  </CCol>
                  <CCol xs={12} md={6}>
                    <div className="border-bottom pb-2">
                      <small className="text-muted d-block">Phone Number:</small>
                      <strong>{client.clientNumber}</strong>
                    </div>
                  </CCol>
                  <CCol xs={12} md={6}>
                    <div className="border-bottom pb-2">
                      <small className="text-muted d-block">Address:</small>
                      <strong className="text-truncate d-inline-block" style={{maxWidth: '100%'}}>
                        {client.clientAddress}
                      </strong>
                    </div>
                  </CCol>
                  <CCol xs={12}>
                    <div className="border-bottom pb-2">
                      <small className="text-muted d-block">Date Of Birth:</small>
                      <strong>{new Date(client.dob).toLocaleDateString()}</strong>
                    </div>
                  </CCol>
                </CRow>
              </CCardBody>
            </CCard>
          </CTabPane>

          {/* --- Policy Details --- */}
          <CTabPane visible={activeTab === 'policy'}>
            <CCard className="shadow-sm border-0">
              <CCardBody className="p-3 p-md-4">
                <h5 className="fw-semibold mb-3 text-secondary fs-5">Assigned Policy</h5>
                <CRow className="g-3">
                  <CCol xs={12} md={6}>
                    <div className="border-bottom pb-2">
                      <small className="text-muted d-block">Policy Name:</small>
                      <strong>{client.policyId?.policyName || '—'}</strong>
                    </div>
                  </CCol>
                  <CCol xs={12} md={6}>
                    <div className="border-bottom pb-2">
                      <small className="text-muted d-block">Plan Type:</small>
                      <strong>{client.policyId?.policyPlan || '—'}</strong>
                    </div>
                  </CCol>
                  <CCol xs={12} md={6}>
                    <div className="border-bottom pb-2">
                      <small className="text-muted d-block">Effective Date:</small>
                      <strong>
                        {client.policyId?.effectiveDate
                          ? new Date(client.policyId.effectiveDate).toLocaleDateString()
                          : '—'}
                      </strong>
                    </div>
                  </CCol>
                  <CCol xs={12} md={6}>
                    <div className="border-bottom pb-2">
                      <small className="text-muted d-block">Renewal Date:</small>
                      <strong>
                        {client.policyId?.renewalDate
                          ? new Date(client.policyId.renewalDate).toLocaleDateString()
                          : '—'}
                      </strong>
                    </div>
                  </CCol>
                  <CCol xs={12}>
                    <div className="border-bottom pb-2">
                      <small className="text-muted d-block">Premium:</small>
                      <div>
                        {client.policyId?.isPremium ? (
                          <CBadge color="success">Yes</CBadge>
                        ) : (
                          <CBadge color="danger">No</CBadge>
                        )}
                      </div>
                    </div>
                  </CCol>
                </CRow>
              </CCardBody>
            </CCard>
          </CTabPane>

          {/* --- Carrier Details --- */}
          <CTabPane visible={activeTab === 'carrier'}>
            <CCard className="shadow-sm border-0">
              <CCardBody className="p-3 p-md-4">
                <h5 className="fw-semibold mb-3 text-secondary fs-5">Assigned Carrier</h5>
                <CRow className="g-3">
                  <CCol xs={12} md={6}>
                    <div className="border-bottom pb-2">
                      <small className="text-muted d-block">Carrier Name:</small>
                      <strong>{client.carrierId?.carrierName || '—'}</strong>
                    </div>
                  </CCol>
                  <CCol xs={12} md={6}>
                    <div className="border-bottom pb-2">
                      <small className="text-muted d-block">Phone Number:</small>
                      <strong>{client.carrierId?.phone || '—'}</strong>
                    </div>
                  </CCol>
                  <CCol xs={12}>
                    <div className="border-bottom pb-2">
                      <small className="text-muted d-block">Portal Link:</small>
                      <div className="mt-1">
                        {client.carrierId?.portalLink ? (
                          <a
                            href={client.carrierId.portalLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary text-decoration-none text-truncate d-inline-block"
                            style={{ maxWidth: '100%' }}
                          >
                            {client.carrierId.portalLink}
                          </a>
                        ) : (
                          '—'
                        )}
                      </div>
                    </div>
                  </CCol>
                </CRow>
              </CCardBody>
            </CCard>
          </CTabPane>
        </CTabContent>

        {/* ✅ Bottom Close Button */}
        <div className="text-end mt-4">
          <CButton color="primary" onClick={() => setVisible(false)}>
            Close
          </CButton>
        </div>
      </CModalBody>
    </CModal>
  )
}

export default ClientDetailsPage
