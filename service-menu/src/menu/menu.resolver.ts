import { UseGuards } from '@nestjs/common';
import { Args, Int, Mutation, Query, Resolver } from '@nestjs/graphql';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { MenuModel } from './menu.model';
import { CreateMenuInput, UpdateMenuInput } from './menu.input';
import { MenuService } from './menu.service';

@Resolver(() => MenuModel)
@UseGuards(JwtAuthGuard, RolesGuard)
export class MenuResolver {
  constructor(private menu: MenuService) {}

  @Query(() => [MenuModel])
  menus() {
    return this.menu.findAll();
  }

  @Query(() => MenuModel)
  menuById(@Args('id', { type: () => Int }) id: number) {
    return this.menu.findOne(id);
  }

  @Mutation(() => MenuModel)
  @Roles('admin')
  createMenu(@Args('input') input: CreateMenuInput) {
    return this.menu.create(input);
  }

  @Mutation(() => MenuModel)
  @Roles('admin')
  updateMenu(@Args('id', { type: () => Int }) id: number, @Args('input') input: UpdateMenuInput) {
    return this.menu.update(id, input);
  }

  @Mutation(() => MenuModel)
  @Roles('admin')
  deleteMenu(@Args('id', { type: () => Int }) id: number) {
    return this.menu.remove(id);
  }
}