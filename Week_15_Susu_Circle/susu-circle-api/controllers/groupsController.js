import { Contribution } from '../models/Contribution.js'
import { Group } from '../models/Group.js'
import { Member } from '../models/Member.js'
import { asyncHandler } from '../utils/asyncHandler.js'

/**
 * GET /groups - list all groups.
 */
export const listGroups = asyncHandler(async (_req, res) => {
  const groups = await Group.find().sort({ createdAt: 1 })
  res.status(200).json(groups)
})

/**
 * GET /groups/:id - return the group attached by findGroup middleware.
 */
export const getGroup = asyncHandler(async (req, res) => {
  res.status(200).json(req.group)
})

/**
 * POST /groups - create a new group from validated payload, saving the authenticated ownerId.
 */
export const createGroup = asyncHandler(async (req, res) => {
  const newGroup = await Group.create({
    ownerId: req.user.id,
    ...req.validatedGroup,
  })

  res.status(201).json(newGroup)
})

/**
 * PATCH /groups/:id - update fields on the group owned by the authenticated user.
 */
export const updateGroup = asyncHandler(async (req, res) => {
  Object.assign(req.group, req.validatedGroupUpdate)
  await req.group.save()
  res.status(200).json(req.group)
})

/**
 * DELETE /groups/:id - delete the group found by findGroup and cascade its members & contributions.
 */
export const deleteGroup = asyncHandler(async (req, res) => {
  const groupId = req.group._id
  await Promise.all([
    Group.findByIdAndDelete(groupId),
    Member.deleteMany({ groupId }),
    Contribution.deleteMany({ groupId }),
  ])

  res.status(204).send()
})
