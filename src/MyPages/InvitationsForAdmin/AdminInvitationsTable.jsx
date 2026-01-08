import React, { useEffect, useState } from "react";
import DataTable from "react-data-table-component";
import axios from "axios";
import {
  CButton,
  CSpinner,
  CInputGroup,
  CInputGroupText,
  CFormInput,
  CContainer,
  CRow,
  CCol,
  CCard,
  CCardBody,
  CBadge,
} from '@coreui/react'
import { CIcon } from '@coreui/icons-react'
import Swal from 'sweetalert2'
import { cilSearch } from '@coreui/icons'

function AdminInvitations() {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState({});
  const [search, setSearch] = useState('');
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
      name: '#',
      selector: (row, index) => index + 1,
      width: '40px',
    },
    {
      name: "Agent",
      selector: (row) => row.name,
      sortable: true,
      minwidth: '100px',
      wrap: true,
      cell: (row) => (
        <div className="d-flex flex-column">
          <strong className="text-truncate" style={{ maxWidth: '120px' }}>
            {row.name}
          </strong>
          <small className="text-muted">{row.email}</small>
        </div>
      ),
    },
    {
      name: "Status",
      selector: (row) => row.status,
      cell: (row) => (
        <CBadge 
          color={
            row.status === "Pending" ? "info" :
            row.status === "Approved" ? "success" :
            row.status === "Suspended" ? "warning" : "danger"
          }
          style={{ fontSize: '0.7rem' }}
        >
          {row.status}
        </CBadge>
      ),
      width: '70px',
    },
    {
      name: "Actions",
      cell: (row) => {
        const isProcessing = processing[row._id];
        const isApproved = row.status === "Approved";
        const isDenied = row.status === "Denied";
        
        return (
          <div className="d-flex gap-1">
            <CButton
              className="text-white"
              color="success"
              size="sm"
              style={{ fontSize: "11px", padding: "2px 6px" }}
              disabled={isProcessing === 'approving' || isProcessing === 'denying' || isApproved}
              onClick={() => approveAgent(row._id)}
            >
              {isProcessing === 'approving' ? (
                <CSpinner size="sm" />
              ) : isApproved ? (
                "✓"
              ) : (
                "Approve"
              )}
            </CButton>
            
            <CButton
              className="text-white"
              color="danger"
              size="sm"
              style={{ fontSize: "11px", padding: "2px 6px" }}
              disabled={isProcessing === 'approving' || isProcessing === 'denying' || isDenied}
              onClick={() => denyAgent(row._id)}
            >
              {isProcessing === 'denying' ? (
                <CSpinner size="sm" />
              ) : isDenied ? (
                "✗"
              ) : (
                "Deny"
              )}
            </CButton>
          </div>
        );
      },
      width: '90px',
    },
  ];

  // Desktop columns
  const desktopColumns = [
    {
      name: '#',
      selector: (row, index) => index + 1,
      width: '60px',
    },
    {
      name: "Name",
      selector: (row) => row.name,
      sortable: true,
      minwidth: '150px',
    },
    {
      name: "Email",
      selector: (row) => row.email,
      minwidth: '200px',
    },
    {
      name: "Phone",
      selector: (row) => row.pnum || '—',
      minwidth: '120px',
    },
    {
      name: "Status",
      selector: (row) => row.status,
      cell: (row) => (
        <CBadge 
          color={
            row.status === "Pending" ? "info" :
            row.status === "Approved" ? "success" :
            row.status === "Suspended" ? "warning" : "danger"
          }
        >
          {row.status}
        </CBadge>
      ),
      minwidth: '100px',
    },
    {
      name: "Actions",
      cell: (row) => {
        const isProcessing = processing[row._id];
        const isApproved = row.status === "Approved";
        const isDenied = row.status === "Denied";

        return (
          <div className="d-flex gap-2" style={{ whiteSpace: "nowrap" }}>
            <CButton
              className="text-white"
              color="success"
              size="sm"
              style={{ width: "80px", fontSize: "12px" }}
              disabled={isProcessing === 'approving' || isProcessing === 'denying' || isApproved}
              onClick={() => approveAgent(row._id)}
            >
              {isProcessing === 'approving' ? (
                <CSpinner size="sm" />
              ) : isApproved ? (
                "Approved"
              ) : (
                "Approve"
              )}
            </CButton>

            <CButton
              className="text-white"
              color="danger"
              size="sm"
              style={{ width: "80px", fontSize: "12px" }}
              disabled={isProcessing === 'approving' || isProcessing === 'denying' || isDenied}
              onClick={() => denyAgent(row._id)}
            >
              {isProcessing === 'denying' ? (
                <CSpinner size="sm" />
              ) : isDenied ? (
                "Denied"
              ) : (
                "Deny"
              )}
            </CButton>
          </div>
        );
      }
    }
  ];

  const filteredInvites = agents.filter((a) =>
    [a.name, a.email, a.status, a.pnum]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const fetchAgents = async () => {
    try {
      const res = await axios.get(`${API_URL}/auth/agent-table-admin`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      setAgents(res.data.agents || []);
    } catch (err) {
      console.error("Error fetching agents:", err);
      Swal.fire({
        icon: "error",
        title: "Failed to load agents",
        text: err.response?.data?.message || "Network error"
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAgents();
  }, []);

  const approveAgent = async (id) => {
    setProcessing(prev => ({ ...prev, [id]: 'approving' }));
    
    try {
      await axios.put(
        `${API_URL}/auth/approve-agent-status/${id}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      Swal.fire({
        icon: "success",
        title: "Agent Approved!",
        text: "Agent has been approved successfully and can now login.",
        timer: 2000,
        toast: true,
        position: "top-end",
        showConfirmButton: false,
      });

      setAgents(prev => prev.map(agent => 
        agent._id === id ? { 
          ...agent, 
          status: "Approved",
          isApproved: true,
          isUserActive: true
        } : agent
      ));
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Approval Failed",
        text: err.response?.data?.message || "Something went wrong",
      });
    } finally {
      setProcessing(prev => ({ ...prev, [id]: false }));
    }
  };

  const denyAgent = async (id) => {
    setProcessing(prev => ({ ...prev, [id]: 'denying' }));
    
    try {
      await axios.put(
        `${API_URL}/auth/deny-agent-status/${id}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      Swal.fire({
        icon: "success",
        title: "Agent Denied!",
        text: "Agent has been denied successfully.",
        timer: 2000,
        toast: true,
        position: "top-end",
        showConfirmButton: false,
      });

      setAgents(prev => prev.map(agent => 
        agent._id === id ? { 
          ...agent, 
          status: "Denied",
          isApproved: false,
          isUserActive: false
        } : agent
      ));
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Denial Failed",
        text: err.response?.data?.message || "Something went wrong",
      });
    } finally {
      setProcessing(prev => ({ ...prev, [id]: false }));
    }
  };

  // Mobile card view
  const renderMobileCardView = () => (
    <CContainer className="px-0">
      {filteredInvites.length === 0 ? (
        <div className="text-center py-5">
          <p className="text-muted">No agent invitations found</p>
          {search && (
            <CButton 
              size="sm" 
              color="secondary" 
              onClick={() => setSearch('')}
              className="mt-2"
            >
              Clear Search
            </CButton>
          )}
        </div>
      ) : (
        filteredInvites.map((agent, index) => {
          const isProcessingBtn = processing[agent._id];
          const isApproved = agent.status === "Approved";
          const isDenied = agent.status === "Denied";
          
          return (
            <CCard key={agent._id} className="mb-3 shadow-sm">
              <CCardBody className="p-3">
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <div>
                    <h6 className="mb-1 fw-bold">{agent.name}</h6>
                    <small className="text-muted">#{index + 1}</small>
                  </div>
                  <div className="d-flex align-items-center gap-1">
                    <CBadge 
                      color={
                        agent.status === "Pending" ? "info" :
                        agent.status === "Approved" ? "success" :
                        agent.status === "Suspended" ? "warning" : "danger"
                      }
                      style={{ fontSize: '0.7rem' }}
                    >
                      {agent.status}
                    </CBadge>
                  </div>
                </div>
                
                <div className="row g-2 mb-3">
                  <div className="col-12">
                    <small className="text-muted">Email</small>
                    <p className="mb-1 small">{agent.email}</p>
                  </div>
                  <div className="col-6">
                    <small className="text-muted">Phone</small>
                    <p className="mb-1 small">{agent.pnum || '—'}</p>
                  </div>
                </div>
                
                {/* Action Buttons */}
                <div className="d-flex gap-2">
                  <CButton
                    className="text-white flex-fill"
                    color="success"
                    size="sm"
                    disabled={isProcessingBtn === 'approving' || isProcessingBtn === 'denying' || isApproved}
                    onClick={() => approveAgent(agent._id)}
                  >
                    {isProcessingBtn === 'approving' ? (
                      <CSpinner size="sm" />
                    ) : isApproved ? (
                      "Approved"
                    ) : (
                      "Approve"
                    )}
                  </CButton>
                  
                  <CButton
                    className="text-white flex-fill"
                    color="danger"
                    size="sm"
                    disabled={isProcessingBtn === 'approving' || isProcessingBtn === 'denying' || isDenied}
                    onClick={() => denyAgent(agent._id)}
                  >
                    {isProcessingBtn === 'denying' ? (
                      <CSpinner size="sm" />
                    ) : isDenied ? (
                      "Denied"
                    ) : (
                      "Deny"
                    )}
                  </CButton>
                </div>
              </CCardBody>
            </CCard>
          );
        })
      )}
    </CContainer>
  );

  return (
    <CContainer fluid className="px-3 px-md-4 py-3">
      {/* Header Section - Responsive */}
      <CRow className="mb-3 mb-md-4 align-items-center">
        <CCol xs={12} md={6} className="mb-3 mb-md-0">
          <h2 className="mb-0 fs-3 fs-md-2 fw-bold">Agent Invitations</h2>
          <p className="text-muted small mb-0">Manage agent approval requests</p>
        </CCol>
        
        <CCol xs={12} md={6}>
          <CRow className="g-2 align-items-center justify-content-end">
            <CCol xs={12} sm={12} md={8} lg={6}>
              <CInputGroup className="w-100">
                <CInputGroupText className="bg-white">
                  <CIcon icon={cilSearch} />
                </CInputGroupText>
                <CFormInput
                  type="text"
                  placeholder="Search Agents..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="border-start-0"
                />
              </CInputGroup>
            </CCol>
          </CRow>
        </CCol>
      </CRow>

      {/* Status Summary - Responsive */}
      <div className="mb-3">
        <CRow className="g-2">
          <CCol xs={6} sm={3}>
            <div className="bg-info text-white p-2 rounded text-center">
              <div className="fw-bold">{agents.filter(a => a.status === "Pending").length}</div>
              <small>Pending</small>
            </div>
          </CCol>
          {/* <CCol xs={6} sm={3}>
            <div className="bg-success text-white p-2 rounded text-center">
              <div className="fw-bold">{agents.filter(a => a.status === "Approved").length}</div>
              <small>Approved</small>
            </div>
          </CCol> */}
          {/* <CCol xs={6} sm={3}>
            <div className="bg-warning text-white p-2 rounded text-center">
              <div className="fw-bold">{agents.filter(a => a.status === "Suspended").length}</div>
              <small>Suspended</small>
            </div>
          </CCol> */}
          <CCol xs={6} sm={3}>
            <div className="bg-danger text-white p-2 rounded text-center">
              <div className="fw-bold">{agents.filter(a => a.status === "Denied").length}</div>
              <small>Denied</small>
            </div>
          </CCol>
        </CRow>
      </div>

      {loading ? (
        <div className="d-flex justify-content-center align-items-center py-5">
          <CSpinner color="primary" variant="grow" />
          <span className="ms-3">Loading agents...</span>
        </div>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="d-none d-md-block">
            <div className="table-responsive shadow-sm border rounded">
              <DataTable
                columns={desktopColumns}
                data={filteredInvites}
                customStyles={customStyles}
                pagination
                paginationPerPage={10}
                paginationRowsPerPageOptions={[10, 20, 30]}
                persistTableHead
                highlightOnHover
                striped
                responsive
                noDataComponent={
                  <div className="text-center py-5">
                    <p className="text-muted">No agent invitations found</p>
                    {search && (
                      <CButton 
                        size="sm" 
                        color="secondary" 
                        onClick={() => setSearch('')}
                        className="mt-2"
                      >
                        Clear Search
                      </CButton>
                    )}
                  </div>
                }
              />
            </div>
          </div>

          {/* Mobile Card View */}
          <div className="d-md-none">
            {renderMobileCardView()}
          </div>
        </>
      )}
    </CContainer>
  );
}

export default AdminInvitations;