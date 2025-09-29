import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { CopyToClipboard } from 'react-copy-to-clipboard'
import EnhancedInput from './components/EnhancedInput'
import './App.css'

function App() {
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    date: new Date().toISOString().split('T')[0],
    totalHours: '',
    projectName: '',
    projectUrl: '',
    completed: [''],
    unfinished: [''],
    blockers: ['No Blocker'],
    concerns: ['No Concern'],
    energyLevel: 5,
    energyNotes: ''
  })

  // UI state
  const [copied, setCopied] = useState(false)

  // Generate formatted report
  const generateReport = () => {
    const formatDate = (dateStr) => {
      const date = new Date(dateStr)
      const options = { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        timeZone: 'UTC'
      }
      return date.toLocaleDateString('en-US', options)
    }

    const formatHours = (hours) => {
      return hours ? `${hours}hr` : '0hr'
    }

    let report = `${formData.name}- ${formatDate(formData.date)} [${formatHours(formData.totalHours)}]\n\n`
    
    if (formData.projectName) {
      report += `Project: ${formData.projectName}\n`
    }
    if (formData.projectUrl) {
      report += `URL: ${formData.projectUrl}\n`
    }
    if (formData.projectName || formData.projectUrl) {
      report += '\n'
    }

    report += 'What I completed today\n'
    formData.completed.filter(item => item.trim()).forEach(item => {
      report += `-- ${item}\n`
    })

    report += '\nWhat I didn\'t finish and why:\n'
    formData.unfinished.filter(item => item.trim()).forEach(item => {
      report += `-- ${item}\n`
    })

    report += '\nBlockers that need attention:\n'
    formData.blockers.filter(item => item.trim()).forEach(item => {
      report += `-- ${item}\n`
    })

    report += '\nConcern:\n'
    formData.concerns.filter(item => item.trim()).forEach(item => {
      report += `-- ${item}\n`
    })

    report += `\nEnergy/mood level (1–10):\n${formData.energyLevel}`
    if (formData.energyNotes.trim()) {
      report += ` – ${formData.energyNotes}`
    }

    return report
  }

  // Handle form field changes
  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  // Handle array field changes
  const handleArrayChange = (field, index, value, subField = null) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].map((item, i) => {
        if (i === index) {
          if (subField) {
            return { ...item, [subField]: value }
          }
          return value
        }
        return item
      })
    }))
  }

  // Add new item to array
  const addArrayItem = (field, defaultValue = '') => {
    setFormData(prev => ({
      ...prev,
      [field]: [...prev[field], defaultValue]
    }))
  }

  // Remove item from array
  const removeArrayItem = (field, index) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index)
    }))
  }

  // Reset form
  const resetForm = () => {
    setFormData({
      name: '',
      date: new Date().toISOString().split('T')[0],
      totalHours: '',
      projectName: '',
      projectUrl: '',
      completed: [''],
      unfinished: [{ task: '', reason: '' }],
      blockers: ['No Blocker'],
      concerns: ['No Concern'],
      energyLevel: 5,
      energyNotes: ''
    })
  }

  // Handle copy feedback
  const handleCopy = () => {
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="app-container">
      <div className="max-width-container">
        <motion.h1 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="app-title"
        >
          Daily Work Report Generator
        </motion.h1>


        <div className="grid-container">
          {/* Form Panel */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="card"
          >
            <h2 className="card-title">Report Details</h2>
            
            {/* Basic Information */}
            <div className="form-section">
              <div className="form-group">
                <label className="form-label">
                  Name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className="form-input"
                  placeholder="Enter your name"
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  Date
                </label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => handleInputChange('date', e.target.value)}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  Total Hours Worked
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={formData.totalHours}
                  onChange={(e) => handleInputChange('totalHours', e.target.value)}
                  className="form-input"
                  placeholder="e.g., 5.5"
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  Project Name / Client Name
                </label>
                <EnhancedInput
                  type="input"
                  value={formData.projectName}
                  onChange={(value) => handleInputChange('projectName', value)}
                  fieldType="project"
                  className="form-input"
                  placeholder="e.g., website banaya, client ka kaam, etc."
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  Project URL / Repo Link
                </label>
                <input
                  type="url"
                  value={formData.projectUrl}
                  onChange={(e) => handleInputChange('projectUrl', e.target.value)}
                  className="form-input"
                  placeholder="https://..."
                />
              </div>
            </div>


            {/* Completed Tasks */}
            <div className="form-section">
              <label className="form-label">
                What I completed today
              </label>
              {formData.completed.map((item, index) => (
                <div key={index} className="repeater-item">
                  <EnhancedInput
                    value={item}
                    onChange={(value) => handleArrayChange('completed', index, value)}
                    fieldType="completed"
                    className="form-textarea repeater-item-full"
                    placeholder="e.g., bug fix kiya, website complete kiya, meeting attend kiya..."
                    rows="2"
                  />
                  {formData.completed.length > 1 && (
                    <button
                      onClick={() => removeArrayItem('completed', index)}
                      className="btn btn-danger btn-small"
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
              <button
                onClick={() => addArrayItem('completed', '')}
                className="btn btn-primary"
              >
                + Add Item
              </button>
            </div>

            {/* Unfinished Tasks */}
            <div className="form-section">
              <label className="form-label">
                What I didn't finish and why
              </label>
              {formData.unfinished.map((item, index) => (
                <div key={index} className="repeater-item">
                  <EnhancedInput
                    value={item}
                    onChange={(value) => handleArrayChange('unfinished', index, value)}
                    fieldType="unfinished_task"
                    className="form-textarea repeater-item-full"
                    placeholder="e.g., testing pending hai kyunki time nahi mila, documentation karna hai client feedback ke liye..."
                    rows="2"
                  />
                  {formData.unfinished.length > 1 && (
                    <button
                      onClick={() => removeArrayItem('unfinished', index)}
                      className="btn btn-danger btn-small"
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
              <button
                onClick={() => addArrayItem('unfinished', '')}
                className="btn btn-primary"
              >
                + Add Item
              </button>
            </div>

            {/* Blockers */}
            <div className="form-section">
              <label className="form-label">
                Blockers that need attention
              </label>
              {formData.blockers.map((item, index) => (
                <div key={index} className="repeater-item">
                  <EnhancedInput
                    value={item}
                    onChange={(value) => handleArrayChange('blockers', index, value)}
                    fieldType="blocker"
                    className="form-textarea repeater-item-full"
                    placeholder="e.g., server down hai, approval pending, resource nahi mil raha..."
                    rows="2"
                  />
                  {formData.blockers.length > 1 && (
                    <button
                      onClick={() => removeArrayItem('blockers', index)}
                      className="btn btn-danger btn-small"
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
              <button
                onClick={() => addArrayItem('blockers', '')}
                className="btn btn-primary"
              >
                + Add Item
              </button>
            </div>

            {/* Concerns */}
            <div className="form-section">
              <label className="form-label">
                Concerns
              </label>
              {formData.concerns.map((item, index) => (
                <div key={index} className="repeater-item">
                  <EnhancedInput
                    value={item}
                    onChange={(value) => handleArrayChange('concerns', index, value)}
                    fieldType="concern"
                    className="form-textarea repeater-item-full"
                    placeholder="e.g., deadline tight hai, team communication issue, budget concern..."
                    rows="2"
                  />
                  {formData.concerns.length > 1 && (
                    <button
                      onClick={() => removeArrayItem('concerns', index)}
                      className="btn btn-danger btn-small"
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
              <button
                onClick={() => addArrayItem('concerns', '')}
                className="btn btn-primary"
              >
                + Add Item
              </button>
            </div>

            {/* Energy Level */}
            <div className="energy-section">
              <label className="form-label">
                Energy/Mood Level (1-10): {formData.energyLevel}
              </label>
              <input
                type="range"
                min="1"
                max="10"
                value={formData.energyLevel}
                onChange={(e) => handleInputChange('energyLevel', parseInt(e.target.value))}
                className="energy-slider"
              />
              <div className="energy-labels">
                <span>1 (Low)</span>
                <span>10 (High)</span>
              </div>
              <EnhancedInput
                value={formData.energyNotes}
                onChange={(value) => handleInputChange('energyNotes', value)}
                fieldType="energy"
                className="form-textarea"
                placeholder="e.g., thoda tired feel kar raha, productive day tha, stress zyada hai..."
                rows="2"
              />
            </div>

            {/* Action Buttons */}
            <div className="button-group">
              <button
                onClick={resetForm}
                className="btn btn-secondary"
              >
                Reset Form
              </button>
            </div>
          </motion.div>

          {/* Preview Panel */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="card preview"
          >
            <div className="preview-header">
              <h2 className="card-title">Live Preview</h2>
              <CopyToClipboard text={generateReport()} onCopy={handleCopy}>
                <button className={`btn ${
                  copied 
                    ? 'btn-success' 
                    : 'btn-primary'
                }`}>
                  {copied ? '✓ Copied!' : 'Copy to Clipboard'}
                </button>
              </CopyToClipboard>
            </div>
            
            <div className="preview-content">
              {generateReport()}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}

export default App
