// src/components/PolicyLimitStatus.jsx
import React, { useState, useEffect } from 'react';
import { 
  CBadge, 
  CProgress, 
  CCard, 
  CCardBody, 
  CCardHeader,
  CButton,
  CRow,
  CCol
} from '@coreui/react';
import axios from 'axios';
import { FaInfoCircle, FaSync, FaExclamationTriangle, FaShieldAlt } from 'react-icons/fa';

const PolicyLimitStatus = ({ onRefresh }) => {
  const [limitStatus, setLimitStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  const API_URL = import.meta.env.VITE_API_URL;

  const fetchPolicyLimit = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `${API_URL}/policy/policy-limit-status`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      if (response.data.success) {
        setLimitStatus(response.data);
      }
    } catch (error) {
      console.error('Failed to fetch policy limit:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPolicyLimit();
  }, []);

  const handleRefresh = () => {
    fetchPolicyLimit();
    if (onRefresh) onRefresh();
  };

  if (loading) {
    return (
      <CCard className="mb-4">
        <CCardBody className="text-center py-3">
          <div className="spinner-border spinner-border-sm text-primary me-2"></div>
          Loading subscription status...
        </CCardBody>
      </CCard>
    );
  }

  if (!limitStatus?.hasPlan) {
    return (
      <CCard className="mb-4 border-warning">
        <CCardHeader className="bg-warning text-dark d-flex justify-content-between align-items-center">
          <strong>No Active Plan</strong>
          <CButton size="sm" color="dark" href="/plans" variant="outline">
            Subscribe Now
          </CButton>
        </CCardHeader>
        <CCardBody>
          <div className="d-flex align-items-center">
            <FaExclamationTriangle className="text-warning me-3" size={24} />
            <div>
              <p className="mb-1">You need to subscribe to a plan to add policies.</p>
              <small className="text-muted">Choose from our available plans to get started.</small>
            </div>
          </div>
        </CCardBody>
      </CCard>
    );
  }

  if (!limitStatus?.canAddPolicies) {
    return (
      <CCard className="mb-4 border-danger">
        <CCardHeader className="bg-danger text-white d-flex justify-content-between align-items-center">
          <strong>Feature Not Available</strong>
          <CButton size="sm" color="light" href="/plans" variant="outline">
            Upgrade Plan
          </CButton>
        </CCardHeader>
        <CCardBody>
          <div className="d-flex align-items-center">
            <FaExclamationTriangle className="text-danger me-3" size={24} />
            <div>
              <p className="mb-1">
                Your current plan <strong>{limitStatus.planName}</strong> doesn't include policy creation.
              </p>
              <small className="text-muted">Upgrade to a plan that includes this feature.</small>
            </div>
          </div>
        </CCardBody>
      </CCard>
    );
  }

  const percentage = limitStatus.isUnlimited 
    ? 0 
    : Math.min(100, (limitStatus.currentPolicyCount / limitStatus.policyLimit) * 100);

  const getColor = () => {
    if (percentage >= 90) return 'danger';
    if (percentage >= 75) return 'warning';
    return 'success';
  };

  return (
    <CCard className="mb-4">
      <CCardHeader className="d-flex justify-content-between align-items-center">
        <div className="d-flex align-items-center">
          <FaShieldAlt className="me-2 text-primary" />
          <strong>Subscription Status</strong>
          <CBadge color="success" className="ms-2">
            {limitStatus.subscriptionStatus}
          </CBadge>
        </div>
        <div>
          <CButton 
            size="sm" 
            color="primary" 
            variant="outline" 
            onClick={handleRefresh}
            title="Refresh status"
          >
            <FaSync />
          </CButton>
        </div>
      </CCardHeader>
      <CCardBody>
        <CRow>
          <CCol md={6}>
            <small className="text-muted d-block mb-1">Current Plan</small>
            <h5 className="mb-3">{limitStatus.planName}</h5>
            <p className="text-muted small">{limitStatus.planDescription}</p>
          </CCol>
          <CCol md={6}>
            <small className="text-muted d-block mb-1">
              Policy Usage
              {limitStatus.isUnlimited && (
                <CBadge color="success" className="ms-2">Unlimited</CBadge>
              )}
            </small>
            
            {limitStatus.isUnlimited ? (
              <div className="text-center py-3">
                <FaInfoCircle className="text-success mb-2" size={32} />
                <p className="mb-0">Unlimited policies available</p>
              </div>
            ) : (
              <>
                <div className="d-flex justify-content-between mb-1">
                  <span>
                    {limitStatus.currentPolicyCount} / {limitStatus.policyLimit}
                  </span>
                  <span className="fw-bold">
                    {limitStatus.remainingPolicyCount} remaining
                  </span>
                </div>
                <CProgress 
                  value={percentage} 
                  color={getColor()}
                  className="mb-3"
                  style={{ height: '10px' }}
                />
                
                {percentage >= 90 && (
                  <div className="alert alert-danger py-2">
                    <FaExclamationTriangle className="me-2" />
                    <small>Near limit! Consider upgrading your plan.</small>
                  </div>
                )}
                
                {percentage >= 75 && percentage < 90 && (
                  <div className="alert alert-warning py-2">
                    <FaExclamationTriangle className="me-2" />
                    <small>Approaching limit. {limitStatus.remainingPolicyCount} policies remaining.</small>
                  </div>
                )}
              </>
            )}
            
            {limitStatus.remainingPolicyCount !== null && limitStatus.remainingPolicyCount <= 2 && (
              <div className="mt-3">
                <CButton 
                  color="primary" 
                  size="sm" 
                  href="/plans"
                  className="w-100"
                >
                  Upgrade Plan for More Policies
                </CButton>
              </div>
            )}
          </CCol>
        </CRow>
      </CCardBody>
    </CCard>
  );
};

export default PolicyLimitStatus;