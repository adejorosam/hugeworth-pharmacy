import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Branch } from '../common/branch.enum';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { StaffRole } from '../common/roles.enum';
import { CreateProductCategoryDto } from './dto/create-product-category.dto';
import { CreateProductDto } from './dto/create-product.dto';
import { RestockDto } from './dto/restock.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { InventoryService } from './inventory.service';
import { Product } from './product.entity';

function hideCostPrice<T extends Partial<Product>>(product: T): T {
  const { costPrice, ...rest } = product;
  return rest as T;
}

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(StaffRole.ADMIN, StaffRole.PHARMACIST, StaffRole.INVENTORY_MANAGER)
@Controller('inventory')
export class InventoryController {
  constructor(private inventoryService: InventoryService) {}

  @Get()
  async findAll(
    @Query('branch') branch: Branch | undefined,
    @CurrentUser() user: { role: StaffRole },
  ) {
    const products = await this.inventoryService.findAll(branch);
    return user.role === StaffRole.ADMIN
      ? products
      : products.map(hideCostPrice);
  }

  @Get('branches/overview')
  branchOverview() {
    return this.inventoryService.branchOverview();
  }

  @Get('categories')
  findAllCategories() {
    return this.inventoryService.findAllCategories();
  }

  @Roles(StaffRole.ADMIN, StaffRole.INVENTORY_MANAGER)
  @Post('categories')
  createCategory(
    @Body() dto: CreateProductCategoryDto,
    @CurrentUser() user: { id: string },
  ) {
    return this.inventoryService.createCategory(dto, user.id);
  }

  @Get(':id')
  async findOne(
    @Param('id') id: string,
    @CurrentUser() user: { role: StaffRole },
  ) {
    const product = await this.inventoryService.findOne(id);
    return user.role === StaffRole.ADMIN ? product : hideCostPrice(product);
  }

  @Roles(StaffRole.ADMIN, StaffRole.INVENTORY_MANAGER)
  @Post()
  create(
    @Body() dto: CreateProductDto,
    @CurrentUser() user: { id: string; role: StaffRole },
  ) {
    if (user.role !== StaffRole.ADMIN) delete dto.costPrice;
    return this.inventoryService.create(dto, user.id);
  }

  @Roles(StaffRole.ADMIN, StaffRole.INVENTORY_MANAGER)
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateProductDto,
    @CurrentUser() user: { id: string; role: StaffRole },
  ) {
    if (user.role !== StaffRole.ADMIN) delete dto.costPrice;
    return this.inventoryService.update(id, dto, user.id);
  }

  @Roles(StaffRole.ADMIN, StaffRole.INVENTORY_MANAGER)
  @Patch(':id/restock')
  restock(
    @Param('id') id: string,
    @Body() dto: RestockDto,
    @CurrentUser() user: { id: string },
  ) {
    return this.inventoryService.restock(id, dto.amount, user.id);
  }

  @Roles(StaffRole.ADMIN, StaffRole.INVENTORY_MANAGER)
  @Delete(':id')
  remove(@Param('id') id: string, @CurrentUser() user: { id: string }) {
    return this.inventoryService.remove(id, user.id);
  }
}
