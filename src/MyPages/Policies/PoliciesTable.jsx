import React, { useEffect, useState } from "react";
import axios from "axios";
import {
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
} from "@coreui/react";
import { FaEye, FaPen, FaTrash } from "react-icons/fa";
import Swal from "sweetalert2";
import DataTable from "react-data-table-component";
import AddPoliciesForm from "./AddPoliciesForm";
import ToggleUpdateModal from "./ToggleUpdateModal";
import PolicyDetailsPage from "./PolicyDetailsPage";

function PoliciesTable({ searchTerm, refresh }) {
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [visible, setVisible] = useState(false);
  const [selectedPolicy, setSelectedPolicy] = useState(null);
  const [detailsVisible, setDetailsVisible] = useState(false);
  const [policyDetails, setPolicyDetails] = useState(null);
  const [premiumModal, setPremiumModal] = useState(false);
  const [activePolicy, setActivePolicy] = useState(null);
  const [isMobile, setIsMobile] = useState(false);

  const API_URL = import.meta.env.VITE_API_URL;

  // Detect screen size
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => {
      window.removeEventListener('resize', checkMobile);
    };
  }, []);

  const customStyles = {
    table: {
      style: {
        border: "1px solid #dee2e6",
        minwidth: isMobile ? "100%" : "auto",
      },
    },
    headRow: {
      style: {
        borderBottom: "2px solid #dee2e6",
        fontSize: isMobile ? "12px" : "14px",
      },
    },
    headCells: {
      style: {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        borderRight: "1px solid #dee2e6",
        fontWeight: "600",
        fontSize: isMobile ? "11px" : "13px",
        padding: isMobile ? "8px 4px" : "12px 8px",
        whiteSpace: isMobile ? "normal" : "nowrap",
      },
    },
    rows: {
      style: {
        borderBottom: "1px solid #dee2e6",
        fontSize: isMobile ? "12px" : "14px",
      },
    },
    cells: {
      style: {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        borderRight: "1px solid #dee2e6",
        padding: isMobile ? "8px 4px" : "12px 8px",
        fontSize: isMobile ? "11px" : "13px",
      },
    },
  };

  // Mobile columns
  const mobileColumns = [
    {
      name: "#",
      selector: (row, i) => i + 1,
      width: "40px",
    },
    {
      name: "Policy",
      selector: (row) => row.policyName,
      sortable: true,
      minwidth: "100px",
      wrap: true,
      cell: (row) => (
        <div className="d-flex flex-column">
          <strong className="text-truncate" style={{ maxWidth: "120px" }}>
            {row.policyName}
          </strong>
          <small className="text-muted">{row.policyPlan}</small>
        </div>
      ),
    },
    {
      name: "Premium",
      cell: (row) => (
        <div className="d-flex flex-column align-items-center">
          <CFormSwitch
            size="sm"
            checked={!!row.isPremium}
            onChange={() => openPremiumModal(row)}
          />
          <small className={`fw-semibold ${row.isPremium ? "text-success" : "text-danger"}`}>
            {row.isPremium ? "Yes" : "No"}
          </small>
        </div>
      ),
      width: "80px",
    },
    {
      name: "Actions",
      cell: (row) => (
        <div className="d-flex justify-content-center align-items-center gap-2">
          <FaPen
            title="Edit Policy"
            className="text-primary"
            style={{ cursor: "pointer", fontSize: "0.9rem" }}
            onClick={() => handleEdit(row)}
          />
          <FaEye
            title="Show Policy Details"
            className="text-success"
            style={{ cursor: "pointer", fontSize: "0.9rem" }}
            onClick={() => handleShowDetails(row._id)}
          />
        </div>
      ),
      width: "70px",
    },
  ];

  // Desktop columns
  const desktopColumns = [
    {
      name: "#",
      selector: (row, i) => i + 1,
      width: "70px",
      sortable: true,
    },
    {
      name: "Policy Name",
      selector: (row) => row.policyName,
      sortable: true,
      minwidth: "150px",
    },
    {
      name: "Plan Type",
      selector: (row) => row.policyPlan,
      sortable: true,
      minwidth: "120px",
    },
    {
      name: "Renewal Date",
      selector: (row) => (row.renewalDate ? new Date(row.renewalDate).toLocaleDateString() : '—'),
      minwidth: "120px",
    },
    {
      name: 'Carrier',
      selector: (row) => row.carrierId?.carrierName || '—',
      sortable: true,
      minwidth: "120px",
    },
    {
      name: "Premium Amount",
      selector: (row) => row.premiumAmount || '0',
      sortable: true,
      minwidth: "120px",
      cell: (row) => (
        <span title={row.premiumAmount || '0'}>
          {row.premiumAmount || '0'}
        </span>
      ),
    },
    {
      name: "Premium",
      cell: (row) => (
        <div className="d-flex align-items-center justify-content-center gap-2 w-100">
          <CFormSwitch
            checked={!!row.isPremium}
            onChange={() => openPremiumModal(row)}
          />
          <span className={`fw-semibold ${row.isPremium ? "text-success" : "text-danger"}`}>
            {row.isPremium ? "Yes" : "No"}
          </span>
        </div>
      ),
      width: "120px",
    },
    {
      name: "Action",
      cell: (row) => (
        <div className="d-flex justify-content-center align-items-center gap-3">
          <FaPen
            title="Edit Policy"
            className="text-primary"
            style={{ cursor: "pointer", fontSize: "1rem" }}
            onClick={() => handleEdit(row)}
          />
          <FaEye
            title="Show Policy Details"
            className="text-success"
            style={{ cursor: "pointer", fontSize: "1rem" }}
            onClick={() => handleShowDetails(row._id)}
          />
        </div>
      ),
      width: "100px",
    },
  ];

  const filteredPolicies = policies.filter((policy) =>
    [policy.policyName, policy.policyPlan, policy.premiumAmount, policy.carrierId?.carrierName]
      .some((field) => field?.toString().toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleShowDetails = async (policyId) => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API_URL}/policy/policy-details/${policyId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPolicyDetails(res.data);
      setDetailsVisible(true);
    } catch (error) {
      console.error('Error fetching Policy details:', error);
    }
  };

  const fetchPolicies = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const res = await axios.get(`${API_URL}/policy/policy-table`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPolicies(res.data.policies || []);
    } catch (err) {
      console.error("Error fetching policies:", err);
      Swal.fire("Error", "Failed to fetch policies.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPolicies();
  }, [refresh]);

  const handleEdit = (policy) => {
    setSelectedPolicy(policy);
    setVisible(true);
  };

  const openPremiumModal = (policy) => {
    setActivePolicy(policy);
    setPremiumModal(true);
  };

  // Mobile card view
  const renderMobileCardView = () => (
    <CContainer className="px-0">
      {filteredPolicies.length === 0 ? (
        <div className="text-center py-5">
          <p className="text-muted">No policies found</p>
        </div>
      ) : (
        filteredPolicies.map((policy, index) => (
          <CCard key={policy._id} className="mb-3 shadow-sm">
            <CCardBody className="p-3">
              <div className="d-flex justify-content-between align-items-start mb-2">
                <div>
                  <small className="text-muted">#{index + 1} • {policy.policyPlan}</small>
                  <h6 className="mb-1 fw-bold">{policy.policyName}</h6>
                </div>
                <div className="d-flex gap-2">
                  <FaPen
                    title="Edit Policy"
                    className="text-primary"
                    style={{ cursor: "pointer", fontSize: "0.9rem" }}
                    onClick={() => handleEdit(policy)}
                  />
                  <FaEye
                    title="Show Policy Details"
                    className="text-success"
                    style={{ cursor: "pointer", fontSize: "0.9rem" }}
                    onClick={() => handleShowDetails(policy._id)}
                  />
                </div>
              </div>
              
              <div className="row g-2">
                <div className="col-6">
                  <small className="text-muted">Renewal Date</small>
                  <p className="mb-1 small">
                    {policy.renewalDate ? new Date(policy.renewalDate).toLocaleDateString() : '—'}
                  </p>
                </div>
                <div className="col-6">
                  <small className="text-muted">Carrier</small>
                  <p className="mb-1 small">{policy.carrierId?.carrierName || '—'}</p>
                </div>
                <div className="col-6">
                  <small className="text-muted">Premium Amount</small>
                  <p className="mb-1 small">{policy.premiumAmount || '0'}</p>
                </div>
                <div className="col-6">
                  <small className="text-muted">Premium</small>
                  <div className="d-flex align-items-center gap-1">
                    <CFormSwitch
                      size="sm"
                      checked={!!policy.isPremium}
                      onChange={() => openPremiumModal(policy)}
                    />
                    <CBadge color={policy.isPremium ? "success" : "danger"}>
                      {policy.isPremium ? "Yes" : "No"}
                    </CBadge>
                  </div>
                </div>
              </div>
            </CCardBody>
          </CCard>
        ))
      )}
    </CContainer>
  );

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
                data={filteredPolicies}
                customStyles={customStyles}
                pagination
                highlightOnHover
                striped
                responsive
                persistTableHead
                noDataComponent={
                  <div className="text-center py-5">
                    <p className="text-muted">No policies found</p>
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

      {/* Policy Details Modal */}
      <PolicyDetailsPage
        visible={detailsVisible}
        setVisible={setDetailsVisible}
        policyDetails={policyDetails}
      />

      {/* Edit Policy Modal */}
      <CModal 
        visible={visible} 
        onClose={() => setVisible(false)} 
        size="lg"
        fullscreen={isMobile ? true : undefined}
        scrollable={isMobile}
      >
        {isMobile && (
          <CModalHeader closeButton>
            <CModalTitle>Edit Policy</CModalTitle>
          </CModalHeader>
        )}
        <CModalBody className={isMobile ? 'p-3' : ''}>
          <AddPoliciesForm
            existingPolicy={selectedPolicy}
            isEditMode={true}
            fetchPolicies={fetchPolicies}
            setVisible={setVisible}
          />
        </CModalBody>
      </CModal>

      {/* Premium Toggle Modal */}
      {premiumModal && activePolicy && (
        <ToggleUpdateModal
          visible={premiumModal}
          setVisible={setPremiumModal}
          policy={activePolicy}
          refresh={fetchPolicies}
        />
      )}
    </>
  );
}

export default PoliciesTable;