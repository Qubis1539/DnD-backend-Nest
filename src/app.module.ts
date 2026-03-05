import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { RoomsModule } from './rooms/rooms.module';
import { SessionsModule } from './sessions/sessions.module';
import { AppService } from './app.service';
import { AppController } from './app.controller';

@Module({
  imports: [
    MongooseModule.forRoot('mongodb://localhost:27017/nest-auth'), // твой URI
    AuthModule,
    UsersModule,
    RoomsModule,
    SessionsModule,
  ],
  controllers:[AppController],
  providers:[
    AppService
  ]
})
export class AppModule {}
