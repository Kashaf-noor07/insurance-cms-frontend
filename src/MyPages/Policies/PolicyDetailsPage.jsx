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
} from '@coreui/react'
import { AiOutlineClose } from 'react-icons/ai'

function PolicyDetailsPage({ visible, setVisible, policyDetails }) {
  const [activeTab, setActiveTab] = useState('policy')

  if (!policyDetails) return null

  const { policy } = policyDetails

  return (
    <CModal
      visible={visible}
      onClose={() => setVisible(false)}
      size="lg"
      fullscreen="md"
      className="policy-details-modal"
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
            alt="policy"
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
              {policy.policyName}
            </h4>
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
                active={activeTab === 'policy'}
                onClick={() => setActiveTab('policy')}
                className="fw-semibold px-3 px-md-4 py-2"
              >
                <i className="bi bi-person-lines-fill me-1 me-md-2"></i>
                <span className="d-none d-md-inline">Policy Info</span>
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

        <CTabContent>
          {/* --- Policy Info --- */}
          <CTabPane visible={activeTab === 'policy'}>
            <CCard className="shadow-sm border-0">
              <CCardBody className="p-3 p-md-4">
                <h5 className="fw-semibold mb-3 text-secondary fs-5">Policy Information</h5>
                <CRow className="g-3">
                  <CCol xs={12}>
                    <div className="border-bottom pb-2">
                      <small className="text-muted d-block">Policy Name:</small>
                      <strong>{policy.policyName}</strong>
                    </div>
                  </CCol>
                  <CCol xs={12} md={6}>
                    <div className="border-bottom pb-2">
                      <small className="text-muted d-block">Plan Type:</small>
                      <strong>{policy.policyPlan}</strong>
                    </div>
                  </CCol>
                  <CCol xs={12} md={6}>
                    <div className="border-bottom pb-2">
                      <small className="text-muted d-block">Effective Date:</small>
                      <strong>
                        {new Date(policy.effectiveDate).toLocaleDateString()}
                      </strong>
                    </div>
                  </CCol>
                  <CCol xs={12} md={6}>
                    <div className="border-bottom pb-2">
                      <small className="text-muted d-block">Renewal Date:</small>
                      <strong>
                        {new Date(policy.renewalDate).toLocaleDateString()}
                      </strong>
                    </div>
                  </CCol>
                  <CCol xs={12} md={6}>
                    <div className="border-bottom pb-2">
                      <small className="text-muted d-block">Premium:</small>
                      <div>
                        {policy.isPremium ? (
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
                  <CCol xs={12}>
                    <div className="border-bottom pb-2">
                      <small className="text-muted d-block">Carrier Name:</small>
                      <strong>{policy.carrierId?.carrierName || '—'}</strong>
                    </div>
                  </CCol>
                  <CCol xs={12}>
                    <div className="border-bottom pb-2">
                      <small className="text-muted d-block">Phone Number:</small>
                      <strong>{policy.carrierId?.phone || '—'}</strong>
                    </div>
                  </CCol>
                </CRow>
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

export default PolicyDetailsPage