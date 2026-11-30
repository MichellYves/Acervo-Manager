import {
  IsInt,
  IsNotEmpty,
  IsString,
  IsUUID,
  Max,
  Min,
} from 'class-validator';

export class AddCartItemDto {
  @IsUUID('all', { message: 'O bookId deve ser um UUID válido.' })
  @IsNotEmpty({ message: 'O bookId é obrigatório.' })
  bookId: string;

  @IsString({ message: 'O title deve ser um texto.' })
  @IsNotEmpty({ message: 'O title é obrigatório.' })
  title: string;

  @IsInt({ message: 'A quantity deve ser um número inteiro.' })
  @Min(1, { message: 'A quantity deve ser no mínimo 1.' })
  @Max(1, { message: 'É permitida apenas 1 cópia por livro por usuário.' })
  @IsNotEmpty({ message: 'A quantity é obrigatória.' })
  quantity: number;
}