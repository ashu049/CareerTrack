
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
      company,
      role,
      location,
      status
    })

    const savedApplication = await application.save()

    res.status(201).json(savedApplication)
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
})

// PUT - Update application
router.put('/:id', async (req, res) => {
  try {
    const updatedApplication = await Application.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user.userId
      },
      req.body,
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
