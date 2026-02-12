import { Module } from '@nestjs/common';
import { PublicationsModule } from './publications/publications.module';

@Module({
  imports: [PublicationsModule],
})
export class AppModule {}
