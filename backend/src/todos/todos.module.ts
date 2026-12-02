import { Module } from '@nestjs/common';
import { AuditLogModule } from '../audit-log/audit-log.module';
import { TodosController } from './todos.controller';
import { TodosService } from './todos.service';

@Module({
  imports: [AuditLogModule],
  controllers: [TodosController],
  providers: [TodosService],
})
export class TodosModule {}
