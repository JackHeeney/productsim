import { harborlinePack, validatePack } from './index'

try {
  validatePack(harborlinePack)
  console.log('Content OK:', harborlinePack.id)
} catch (error) {
  console.error(error)
  process.exit(1)
}
