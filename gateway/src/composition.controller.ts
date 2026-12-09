import { Controller, Get, Param, Req } from '@nestjs/common';
import { CompositionService } from './composition.service';
import { userHeaders } from './http';

// Endpoint komposisi REST: gabungan data service-menu + service-ulasan
@Controller()
export class CompositionController {
  constructor(private composition: CompositionService) {}

  @Get(['v1/menu/:id/lengkap', 'v2/menu/:id/lengkap'])
  lengkap(@Param('id') id: string, @Req() req: any) {
    return this.composition.menuLengkap(id, userHeaders(req));
  }
}