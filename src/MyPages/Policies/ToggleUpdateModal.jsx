import {
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter,
  CFormInput,
  CFormLabel,
  CButton,
  CContainer,
  CRow,
  CCol,
} from "@coreui/react";
import axios from "axios";
import { useState } from "react";

function ToggleUpdateModal({ visible, setVisible, policy, refresh }) {
  const [premiumAmount, setPremiumAmount] = useState(
    policy?.premiumAmount || 0
  );

  const API_URL = import.meta.env.VITE_API_URL;

  const handleSubmit = async () => {
    const token = localStorage.getItem("token");

    await axios.put(
      `${API_URL}/policy/toggle-premium/${policy._id}`,
      { premiumAmount },
      { headers: { Authorization: `Bearer ${token}` } }
    );

    refresh();
    setVisible(false);
  };

  return (
    <CModal 
      visible={visible} 
      onClose={() => setVisible(false)}
      fullscreen="sm"
    >
      <CModalHeader className="p-3 p-md-4">
        <CModalTitle className="fs-5 fs-md-4">
          Update Premium Status
        </CModalTitle>
      </CModalHeader>

      <CModalBody className="p-3 p-md-4">
        <CRow className="g-3">
          <CCol xs={12}>
            <CFormLabel className="fw-semibold">Premium Amount</CFormLabel>
            <CFormInput
              type="number"
              value={premiumAmount}
              onChange={(e) => setPremiumAmount(e.target.value)}
              placeholder="Enter premium amount"
              className="p-3"
              size="lg"
            />
          </CCol>
          <CCol xs={12}>
            <div className="alert alert-info p-2 p-md-3 mb-0">
              <small className="d-flex align-items-center">
                <i className="bi bi-info-circle me-2"></i>
                <span>Enter amount &gt; 0 to make premium, 0 to remove premium</span>
              </small>
            </div>
          </CCol>
        </CRow>
      </CModalBody>

      <CModalFooter className="p-3 p-md-4">
        <CRow className="w-100 g-2">
          <CCol xs={6} md={6}>
            <CButton 
              color="secondary" 
              onClick={() => setVisible(false)}
              className="w-100"
            >
              Cancel
            </CButton>
          </CCol>
          <CCol xs={6} md={6}>
            <CButton 
              color="primary" 
              onClick={handleSubmit}
              className="w-100"
            >
              Save
            </CButton>
          </CCol>
        </CRow>
      </CModalFooter>
    </CModal>
  );
}

export default ToggleUpdateModal;