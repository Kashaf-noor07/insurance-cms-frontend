import React, { useEffect, useState } from 'react'
import {
  CFormSelect,
  CButton,
  CModal,
  CModalBody,
  CModalFooter,
  CModalHeader,
  CModalTitle,
  CContainer,
  CRow,
  CCol,
} from '@coreui/react'
import axios from 'axios'
import Swal from 'sweetalert2'
import { FaSave, FaSpinner } from 'react-icons/fa'

const StatusUpdateModal = ({ visible, setVisible, appointment, refresh }) => {
  const [status, setStatus] = useState("")
  const [loading, setLoading] = useState(false)
  
  useEffect(() => {
    if (appointment) {
      setStatus(appointment.status)
    }
  }, [appointment])

  const API_URL = import.meta.env.VITE_API_URL

  const handleUpdate = async () => {
    setLoading(true)
    try {
      const token = localStorage.getItem("token")

      await axios.put(
        `${API_URL}/appointment/update-appointment-status/${appointment._id}`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      )

      Swal.fire({
        icon: "success",
        toast: true,
        position: "top-end",
        title: "Status updated!",
        showConfirmButton: false,
        timer: 2000,
      })

      setVisible(false)
      refresh()
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <CModal 
      visible={visible} 
      onClose={() => setVisible(false)} 
      size="md"
      fullscreen="sm"
    >
      <CModalHeader className="p-3 p-md-4">
        <CModalTitle className="fs-5 fs-md-4">Update Status</CModalTitle>
      </CModalHeader>

      <CModalBody className="p-3 p-md-4">
        <CRow className="g-3">
          <CCol xs={12}>
            <div className="mb-3">
              <label className="form-label fw-semibold">Appointment</label>
              <div className="form-control bg-light">
                {appointment?.appointmentName || '—'}
              </div>
            </div>
          </CCol>
          <CCol xs={12}>
            <div className="mb-3">
              <label className="form-label fw-semibold">Current Status</label>
              <CFormSelect 
                value={status} 
                onChange={(e) => setStatus(e.target.value)}
                className="p-3"
                size="sm"
              >
                <option value="">--Select Status--</option>
                <option value="Pending">Pending</option>
                <option value="Scheduled">Scheduled</option>
                <option value="Completed">Completed</option>
                <option value="Canceled">Canceled</option>
              </CFormSelect>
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
              disabled={loading}
            >
              Cancel
            </CButton>
          </CCol>
          <CCol xs={6} md={6}>
            <CButton 
              color="primary" 
              disabled={loading} 
              onClick={handleUpdate}
              className="w-100 d-flex align-items-center justify-content-center gap-2"
            >
              {loading ? (
                <>
                  <FaSpinner className="fa-spin" /> 
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <FaSave />
                  <span>Update</span>
                </>
              )}
            </CButton>
          </CCol>
        </CRow>
      </CModalFooter>
    </CModal>
  )
}

export default StatusUpdateModal