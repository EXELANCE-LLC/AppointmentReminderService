import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { RemindersProcessor } from './reminders.processor';

@Module({
  imports: [
    BullModule.registerQueue({
      name: 'reminders',
    }),
  ],
  providers: [RemindersProcessor],
})
export class RemindersModule {}

