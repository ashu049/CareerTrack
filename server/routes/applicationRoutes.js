
const express = require('express')
const router = express.Router()

const Application = require('../models/Application')
const authMiddleware = require('../middleware/authMiddleware')

// Protect all application routes
router.use(authMiddleware)

// GET - Fetch logged-in user's applications
router.get('/', async (req, res) => {
  try {
    const applications = await Application.find({
      user: req.user.userId
    }).sort({ createdAt: -1 })

    res.status(200).json(applications)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// POST - Add application
router.post('/', async (req, res) => {
  try {
    const { company, role, location, status } = req.body

    if (!company?.trim() || !role?.trim()) {
      return res.status(400).json({
        message: 'Company and role are required'
      })
    }

    const application = new Application({
      user: req.user.userId,
      company: company.trim(),
      role: role.trim(),
      location,
      status
    })

    const savedApplication = await application.save()

    res.status(201).json(savedApplication)
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
})

// PUT - Update application securely
router.put('/:id', async (req, res) => {
  try {
    const allowedFields = ['company', 'role', 'location', 'status']
    const updates = {}

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        updates[field] = req.body[field]
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: 'No valid fields provided for update'
      })
    }

    if ('company' in updates) {
      if (typeof updates.company !== 'string' || !updates.company.trim()) {
        return res.status(400).json({
          message: 'Company cannot be empty'
        })
      }
      updates.company = updates.company.trim()
    }

    if ('role' in updates) {
      if (typeof updates.role !== 'string' || !updates.role.trim()) {
        return res.status(400).json({
          message: 'Role cannot be empty'
        })
      }
      updates.role = updates.role.trim()
    }

    if ('location' in updates && typeof updates.location !== 'string') {
      return res.status(400).json({
        message: 'Location must be a string'
      })
    }

    const updatedApplication = await Application.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user.userId
      },
      { $set: updates },
      { new: true, runValidators: true }
    )

    if (!updatedApplication) {
      return res.status(404).json({
        message: 'Application not found'
      })
    }

    res.status(200).json(updatedApplication)
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
})

// DELETE - Remove application
router.delete('/:id', async (req, res) => {
  try {
    const deletedApplication = await Application.findOneAndDelete({
      _id: req.params.id,
      user: req.user.userId
    })

    if (!deletedApplication) {
      return res.status(404).json({
        message: 'Application not found'
      })
    }

    res.status(200).json({
      message: 'Application deleted successfully'
    })
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
})

module.exports = router
