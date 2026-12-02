import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { BulkStatusDto } from './dto/bulk-status.dto';
import { CreateTodoDto } from './dto/create-todo.dto';
import { DeleteCompletedDto } from './dto/delete-completed.dto';
import { QueryTodosDto } from './dto/query-todos.dto';
import { UpdateTodoDto } from './dto/update-todo.dto';
import { TodosService } from './todos.service';

@Controller('todos')
export class TodosController {
  constructor(private readonly todosService: TodosService) {}

  @Get()
  findAll(@Query() query: QueryTodosDto) {
    return this.todosService.findAll(query);
  }

  @Post()
  create(@Body() dto: CreateTodoDto) {
    return this.todosService.create(dto);
  }

  // static routes must be declared before ':id'
  @Patch('bulk-status')
  bulkUpdateStatus(@Body() dto: BulkStatusDto) {
    return this.todosService.bulkUpdateStatus(dto);
  }

  @Delete('completed')
  removeCompleted(@Query() { userId }: DeleteCompletedDto) {
    return this.todosService.removeCompleted(userId);
  }

  @Get(':id/logs')
  async findLogs(@Param('id', ParseIntPipe) id: number) {
    return this.todosService.findLogs(id);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateTodoDto) {
    return this.todosService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.todosService.remove(id);
  }
}
