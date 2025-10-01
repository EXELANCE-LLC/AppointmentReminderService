import { Processor, WorkerHost, OnWorkerEvent } from '@nestjs/bullmq';
import { Job } from 'bullmq';

@Processor('reminders', {
  concurrency: 5,
})
export class RemindersProcessor extends WorkerHost {
  async process(job: Job): Promise<any> {
    const { userName, appointmentTitle, reminderType, appointmentId, userId } = job.data;

    // Simulate sending reminder (in real app, this would send email/SMS/push notification)
    console.log(
      `[ReminderService] ${reminderType} kaldı → Kullanıcı: ${userName}, Randevu: ${appointmentTitle}`,
    );

    // For testing retry mechanism: Uncomment to simulate failure on first attempt
    // if (job.attemptsMade < 2) {
    //   throw new Error('Simulated failure for retry testing');
    // }

    return {
      success: true,
      appointmentId,
      userId,
      reminderType,
      sentAt: new Date().toISOString(),
    };
  }

  @OnWorkerEvent('completed')
  onCompleted(job: Job) {
    console.log(
      `[ReminderProcessor] Job ${job.id} completed successfully. Attempts: ${job.attemptsMade}`,
    );
  }

  @OnWorkerEvent('failed')
  onFailed(job: Job, error: Error) {
    console.error(
      `[ReminderProcessor] Job ${job.id} failed after ${job.attemptsMade} attempts. Error: ${error.message}`,
    );
  }

  @OnWorkerEvent('active')
  onActive(job: Job) {
    console.log(
      `[ReminderProcessor] Job ${job.id} is now active. Attempt: ${job.attemptsMade + 1}`,
    );
  }
}

