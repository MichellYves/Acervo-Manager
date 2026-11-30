import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { AddCartItemDto } from './dto/add-cart-item.dto';

export interface CartItem {
  bookId: string | number;
  title?: string;
  quantity: number;
}

export interface CheckoutSummary {
  message: string;
  userId: string;
  totalBooks: number;
  items: CartItem[];
  checkedOutAt: string;
  emprestimos?: unknown[];
}

@Injectable()
export class CartService {
  private readonly maxBooksPerCart = 3;
  private readonly carts = new Map<string, CartItem[]>();
  private readonly springBaseUrl =
    process.env.SPRING_API_URL ?? 'http://localhost:8080';

  getCart(userId: string): CartItem[] {
    return this.carts.get(userId) ?? [];
  }

  addItem(userId: string, item: AddCartItemDto): CartItem[] {
    const currentCart = this.getCart(userId);

    const alreadyInCart = currentCart.some(
      (entry) => String(entry.bookId) === String(item.bookId),
    );
    if (alreadyInCart) {
      throw new BadRequestException(
        'Você já adicionou este livro ao carrinho. É permitida apenas 1 cópia por pessoa.',
      );
    }

    if (currentCart.length >= this.maxBooksPerCart) {
      throw new BadRequestException(
        `Limite atingido: você só pode adicionar até ${this.maxBooksPerCart} livros por carrinho.`,
      );
    }

    const updatedCart: CartItem[] = [
      ...currentCart,
      {
        bookId: item.bookId,
        title: item.title,
        quantity: 1,
      },
    ];

    this.carts.set(userId, updatedCart);
    return updatedCart;
  }

  removeItem(userId: string, bookId: string): CartItem[] {
    const currentCart = this.getCart(userId);
    const filteredCart = currentCart.filter(
      (entry) => String(entry.bookId) !== String(bookId),
    );

    if (filteredCart.length === currentCart.length) {
      throw new NotFoundException(`Item ${bookId} não encontrado no carrinho.`);
    }

    this.carts.set(userId, filteredCart);
    return filteredCart;
  }

  clearCart(userId: string): { message: string; items: CartItem[] } {
    this.carts.set(userId, []);
    return {
      message: 'Carrinho limpo com sucesso.',
      items: [],
    };
  }

  async checkout(userId: string): Promise<CheckoutSummary> {
    const currentCart = this.getCart(userId);

    if (currentCart.length === 0) {
      throw new BadRequestException(
        'Não é possível finalizar o checkout com o carrinho vazio.',
      );
    }

    const checkedOutItems = [...currentCart];
    const emprestimosCriados: unknown[] = [];

    for (const item of checkedOutItems) {
      let response: Response;

      try {
        response = await fetch(`${this.springBaseUrl}/emprestimos`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            usuarioId: userId,
            livroId: String(item.bookId),
          }),
        });
      } catch {
        throw new BadRequestException(
          'Não foi possível conectar ao serviço Spring Boot para concluir o empréstimo.',
        );
      }

      if (!response.ok) {
        const errorBody = await response.text();
        throw new BadRequestException(
          `Falha ao registrar empréstimo do livro ${item.bookId}: ${errorBody || response.statusText}`,
        );
      }

      emprestimosCriados.push(await response.json());
    }

    this.clearCart(userId);

    return {
      message: 'Checkout realizado com sucesso.',
      userId,
      totalBooks: checkedOutItems.length,
      items: checkedOutItems,
      checkedOutAt: new Date().toISOString(),
      emprestimos: emprestimosCriados,
    };
  }
}