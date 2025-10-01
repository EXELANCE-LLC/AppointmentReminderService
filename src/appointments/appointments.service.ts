import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { Appointment } from './entities/appointment.entity';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';

@Injectable()
export class AppointmentsService {
  constructor(
    @InjectRepository(Appointment)
    private appointmentsRepository: Repository<Appointment>,
    @InjectQueue('reminders')
    private remindersQueue: Queue,
  ) {}

  async create(createAppointmentDto: CreateAppointmentDto, userId: string) {
    const appointment = this.appointmentsRepository.create({
      ...createAppointmentDto,
      userId,
    });

    const savedAppointment = await this.appointmentsRepository.save(appointment);

    // Reload appointment with user relation
    const appointmentWithUser = await this.appointmentsRepository.findOne({
      where: { id: savedAppointment.id },
      relations: ['user'],
    });

    // Schedule reminder jobs
    await this.scheduleReminders(appointmentWithUser);

    // Reload appointment again to get updated job IDs
    const finalAppointment = await this.appointmentsRepository.findOne({
      where: { id: savedAppointment.id },
      relations: ['user'],
    });

    return finalAppointment;
  }

  async scheduleReminders(appointment: Appointment) {
    const appointmentTime = new Date(appointment.appointmentDate).getTime();
    const now = Date.now();

    // Calculate delay for 24 hours before appointment
    const delay24h = appointmentTime - now - 24 * 60 * 60 * 1000;
    // Calculate delay for 1 hour before appointment
    const delay1h = appointmentTime - now - 1 * 60 * 60 * 1000;

    // Schedule 24-hour reminder if the appointment is more than 24 hours away
    if (delay24h > 0) {
      const job24h = await this.remindersQueue.add(
        'send-reminder',
        {
          appointmentId: appointment.id,
          userId: appointment.userId,
          userName: appointment.user.fullName,
          appointmentTitle: appointment.title,
          reminderType: '24 saat',
        },
        {
          delay: delay24h,
          attempts: 3, // Retry mechanism: 3 attempts total (1 original + 2 retries)
          backoff: {
            type: 'exponential',
            delay: 5000, // Start with 5 seconds delay
          },
          removeOnComplete: false,
          removeOnFail: false,
        },
      );

      // Update appointment with job ID
      await this.appointmentsRepository.update(appointment.id, {
        reminder24hJobId: job24h.id as string,
      });
    }

    // Schedule 1-hour reminder if the appointment is more than 1 hour away
    if (delay1h > 0) {
      const job1h = await this.remindersQueue.add(
        'send-reminder',
        {
          appointmentId: appointment.id,
          userId: appointment.userId,
          userName: appointment.user.fullName,
          appointmentTitle: appointment.title,
          reminderType: '1 saat',
        },
        {
          delay: delay1h,
          attempts: 3, // Retry mechanism: 3 attempts total (1 original + 2 retries)
          backoff: {
            type: 'exponential',
            delay: 5000, // Start with 5 seconds delay
          },
          removeOnComplete: false,
          removeOnFail: false,
        },
      );

      // Update appointment with job ID
      await this.appointmentsRepository.update(appointment.id, {
        reminder1hJobId: job1h.id as string,
      });
    }
  }

  async findAll(userId: string) {
    return this.appointmentsRepository.find({
      where: { userId },
      order: { appointmentDate: 'ASC' },
    });
  }

  async findOne(id: string, userId: string) {
    const appointment = await this.appointmentsRepository.findOne({
      where: { id, userId },
    });

    if (!appointment) {
      throw new NotFoundException('Appointment not found');
    }

    return appointment;
  }

  async update(id: string, updateAppointmentDto: UpdateAppointmentDto, userId: string) {
    const appointment = await this.findOne(id, userId);

    // If appointment date is being updated, cancel old reminders and schedule new ones
    if (updateAppointmentDto.appointmentDate) {
      await this.cancelReminders(appointment);
    }

    Object.assign(appointment, updateAppointmentDto);
    const updatedAppointment = await this.appointmentsRepository.save(appointment);

    // Schedule new reminders if date was updated
    if (updateAppointmentDto.appointmentDate) {
      await this.scheduleReminders(updatedAppointment);
    }

    return updatedAppointment;
  }

  async remove(id: string, userId: string) {
    const appointment = await this.findOne(id, userId);

    // Cancel reminder jobs before deleting
    await this.cancelReminders(appointment);

    await this.appointmentsRepository.remove(appointment);

    return { message: 'Appointment deleted successfully' };
  }

  async cancelReminders(appointment: Appointment) {
    // Cancel 24-hour reminder job
    if (appointment.reminder24hJobId) {
      const job24h = await this.remindersQueue.getJob(appointment.reminder24hJobId);
      if (job24h) {
        await job24h.remove();
        console.log(`[AppointmentService] Cancelled 24h reminder job: ${appointment.reminder24hJobId}`);
      }
    }

    // Cancel 1-hour reminder job
    if (appointment.reminder1hJobId) {
      const job1h = await this.remindersQueue.getJob(appointment.reminder1hJobId);
      if (job1h) {
        await job1h.remove();
        console.log(`[AppointmentService] Cancelled 1h reminder job: ${appointment.reminder1hJobId}`);
      }
    }
  }
}

