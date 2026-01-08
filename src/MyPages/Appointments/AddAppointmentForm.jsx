import React, { useEffect, useState } from 'react'
import {
  CForm,
  CFormInput,
  CFormLabel,
  CFormSelect,
  CFormTextarea,
  CRow,
  CCol,
  CCard,
  CCardBody,
  CButton,
  CToaster,
  CToast,
  CToastBody,
  CToastHeader,
  
} from '@coreui/react'
import axios from 'axios'
import Swal from 'sweetalert2'
import { FaSpinner, FaSave, FaEdit, FaTrash } from 'react-icons/fa'
import { useNavigate } from 'react-router-dom'
import { FaPlusCircle } from 'react-icons/fa'
const API_URL = import.meta.env.VITE_API_URL

const AddAppointmentForm = ({
  existingAppointment = null,
  isEditMode = false,
  setVisible,
  fetchAppointments,
  triggerRefresh,
}) => {
  const [formData, setFormData] = useState({
    appointmentName:'',
    agentId: '',
    clientId: '',
    startTime: '',
    endTime: '',
    location: '',
    type: '',
    notes: [''],
  })

  const [agents, setAgents] = useState([])
  const [clients, setClients] = useState([])

  const [validated, setValidated] = useState(false)
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState(null)

  const navigate = useNavigate()

  // Fetch Agents + Clients for dropdowns
  useEffect(() => {
    const fetchData = async () => {
      const token = localStorage.getItem('token')
      try {
        const [agentsRes, clientsRes] = await Promise.all([
          axios.get(`${API_URL}/auth/appointment-agent`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          axios.get(`${API_URL}/client/appointment-client`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ])

        setAgents(agentsRes.data.agents || [])
        setClients(clientsRes.data.clients || [])
      } catch (err) {
        console.error(err)
      }
    }
    fetchData()
  }, [])

  // Load existing data in edit mode
  useEffect(() => {
    if (existingAppointment) {
      setFormData({
        appointmentName: existingAppointment.appointmentName || '',
        agentId: existingAppointment.agentId?._id || '',
        clientId: existingAppointment.clientId?._id || '',
        startTime: existingAppointment.startTime?.slice(0, 16) || '',
        endTime: existingAppointment.endTime?.slice(0, 16) || '',
        location: existingAppointment.location || '',
        type: existingAppointment.type || '',
        notes: existingAppointment.notes?.length ? existingAppointment.notes : [''],
      })
    }
  }, [existingAppointment])

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  // Handle dynamic notes
  const handleNoteChange = (index, value) => {
    const updatedNotes = [...formData.notes]
    updatedNotes[index] = value
    setFormData({ ...formData, notes: updatedNotes })
  }

  const addNoteField = () => {
    setFormData({ ...formData, notes: [...formData.notes, ''] })
  }

  const removeNoteField = (index) => {
    if (formData.notes.length > 1) {
      const updatedNotes = formData.notes.filter((_, i) => i !== index)
      setFormData({ ...formData, notes: updatedNotes })
    }
  }

  const showToast = (title, message) => {
    setToast(
      <CToast autohide={false} visible>
        <CToastHeader closeButton>
          <strong className="me-auto">{title}</strong>
        </CToastHeader>
        <CToastBody>{message}</CToastBody>
      </CToast>,
    )
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const form = e.currentTarget

    if (!form.checkValidity()) {
      e.stopPropagation()
      setValidated(true)
      return
    }

    if (new Date(formData.endTime) <= new Date(formData.startTime)) {
      showToast('Error', 'End time must be greater than start time.')
      return
    }

    setLoading(true)
    setValidated(true)

    const token = localStorage.getItem('token')

    try {
      if (isEditMode && existingAppointment?._id) {
        await axios.put(
          `${API_URL}/appointment/update-appointment/${existingAppointment._id}`,
          formData,
          { headers: { Authorization: `Bearer ${token}` } },
        )

        Swal.fire({
          icon: 'success',
          toast: true,
          position: 'top-end',
          title: 'Appointment updated successfully!',
          showConfirmButton: false,
          timer: 3000,
        })

        if (fetchAppointments) fetchAppointments()
        setVisible(false)
      } else {
        await axios.post(`${API_URL}/appointment/add-appointment`, formData, {
          headers: { Authorization: `Bearer ${token}` },
        })

        Swal.fire({
          icon: 'success',
          toast: true,
          position: 'top-end',
          title: 'Appointment created successfully!',
          showConfirmButton: false,
          timer: 3000,
        })

        if (triggerRefresh) triggerRefresh()
        setVisible(false)

        setFormData({
          appointmentName: '',
          agentId: '',
          clientId: '',
          startTime: '',
          endTime: '',
          location: '',
          type: '',
          notes: [''],
        })
        setValidated(false)
      }
    } catch (err) {
      console.error(err)
      showToast('Error', err.response?.data?.message || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <CCard className=" border-0">
        <h4 className="fw-bold p-4 mb-0">
          {isEditMode ? 'Update Appointment' : 'Add Appointment'}
        </h4>

        <CCardBody>
          <CForm noValidate validated={validated} onSubmit={handleSubmit}>
            {/* Appointment Details */}
            <fieldset className="border p-3 mb-4 rounded">
              <legend className="float-none w-auto px-2 text-primary fs-6 fw-semibold">
                Appointment Details
              </legend>
              <CRow>
                <CCol md={12}>
                    <CFormLabel>
                    Appointment Name <span className="text-danger">*</span>
                  </CFormLabel>

                  <CFormInput
                    type="text"
                    name="appointmentName"
                    value={formData.appointmentName}
                    onChange={handleChange}
                    required
                    feedbackInvalid="Please provide a Name."
                  />
                </CCol>
              </CRow>
              <CRow>
                <CCol md={6} className="mb-3">
                  <CFormLabel>
                    Start Time <span className="text-danger">*</span>
                  </CFormLabel>

                  <CFormInput
                    type="datetime-local"
                    name="startTime"
                    min={new Date().toISOString().slice(0, 16)}
                    value={formData.startTime}
                    onChange={handleChange}
                    required
                    feedbackInvalid="Please provide a valid Time."
                  />
                </CCol>

                <CCol md={6} className="mb-3">
                  <CFormLabel>
                    End Time <span className="text-danger">*</span>
                  </CFormLabel>
                  <CFormInput
                    type="datetime-local"
                    name="endTime"
                    min={formData.startTime || new Date().toISOString().slice(0, 16)}
                    value={formData.endTime}
                    onChange={handleChange}
                    required
                     feedbackInvalid="Please provide a valid Time."
                  />
                </CCol>
              </CRow>

              <CRow>
                <CCol md={6} className="mb-3">
                  <CFormLabel>
                    Location <span className="text-danger">*</span>
                  </CFormLabel>
                  <CFormTextarea
                    rows={1}
                    type="text"
                    name="location"
                    placeholder="Enter location"
                    value={formData.location}
                    onChange={handleChange}
                    required
                     feedbackInvalid="Please provide a location."
                  />
                </CCol>

                <CCol md={6} className="mb-3">
                  <CFormLabel>
                   Appointment Type <span className="text-danger">*</span>
                  </CFormLabel>
                  <CFormSelect name="type" value={formData.type} onChange={handleChange}
                   feedbackInvalid="Please select a Type."
                  required>
                    <option value="">--Select Type--</option>
                    <option >Phone Call </option>
                    <option >Home Visit</option>
                    <option >Seminar</option>
                  </CFormSelect>
                </CCol>
              </CRow>
            </fieldset>

            <fieldset className="border p-3 mb-4 rounded">
              <legend className="float-none w-auto px-2 text-primary fs-6 fw-semibold">
                Assign Agent & Client
              </legend>

              <CRow>
                <CCol md={6} className="mb-3">
                  <CFormLabel>
                    Agent <span className="text-danger">*</span>
                  </CFormLabel>
                  <CFormSelect
                    name="agentId"
                    value={formData.agentId}
                    onChange={handleChange}
                    required
                     feedbackInvalid="Please select an agent."
                  >
                    <option value="">--Select Agent--</option>
                    {agents.map((ag) => (
                      <option key={ag._id} value={ag._id}>
                        {ag.name}
                      </option>
                    ))}
                  </CFormSelect>
                </CCol>

                <CCol md={6} className="mb-3">
                  <CFormLabel>
                    Client <span className="text-danger">*</span>
                  </CFormLabel>
                  <CFormSelect
                    name="clientId"
                    value={formData.clientId}
                    onChange={handleChange}
                    required
                     feedbackInvalid="Please select a client."
                  >
                    <option value="">--Select Client--</option>
                    {clients.map((cl) => (
                      <option key={cl._id} value={cl._id}>
                        {cl.clientName}
                      </option>
                    ))}
                  </CFormSelect>
                </CCol>
              </CRow>
              <CButton className='text-white btn d-flex align-items-center text-wrap gap-2 my-2' 
              color="info" size="sm" onClick={addNoteField}>
                <FaPlusCircle size={10} />
                Add Note
              </CButton>
              {formData.notes.map((note, index) => (
                <CRow key={index} className="mb-2">
                  <CCol md={10}>
                    <CFormInput
                      type="text"
                      value={note}
                      placeholder="Enter note"
                      onChange={(e) => handleNoteChange(index, e.target.value)}
                    />
                  </CCol>
                  <CCol md={2}>
                    <CButton
                      className='text-white btn d-flex align-items-center text-wrap gap-2 my-2'
                      color="danger"
                       size="sm"
                      onClick={() => removeNoteField(index)}
                      disabled={formData.notes.length === 1}
                    >
                        <FaTrash size={10} />
                      Remove
                    </CButton>
                  </CCol>
                </CRow>
              ))}
            </fieldset>

            {/* Buttons */}
            <div className="d-flex justify-content-end gap-3 mt-3">
              <CButton
                color="secondary"
                type="button"
                onClick={() => (setVisible ? setVisible(false) : navigate('/appointments'))}
              >
                Cancel
              </CButton>

              <CButton color="primary" type="submit" disabled={loading}>
                {loading ? (
                  <>
                    <FaSpinner className="me-2 fa-spin" />{' '}
                    {isEditMode ? 'Updating...' : 'Saving...'}
                  </>
                ) : isEditMode ? (
                  <>
                    <FaEdit className="me-2" /> Update Appointment
                  </>
                ) : (
                  <>
                    <FaSave className="me-2" /> Save Appointment
                  </>
                )}
              </CButton>
            </div>
          </CForm>
        </CCardBody>
      </CCard>

      <CToaster placement="top-end">{toast}</CToaster>
    </>
  )
}

export default AddAppointmentForm
