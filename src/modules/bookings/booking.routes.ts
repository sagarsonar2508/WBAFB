import { Router } from 'express';
import { bookingController } from './booking.controller';

const router = Router();

router.post('/', (req, res) => bookingController.createBooking(req, res));
router.get('/', (req, res) => bookingController.getBookings(req, res));
router.put('/:id', (req, res) => bookingController.updateBooking(req, res));
router.delete('/:id', (req, res) => bookingController.deleteBooking(req, res));

export default router;
