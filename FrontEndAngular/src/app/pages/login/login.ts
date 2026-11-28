import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})
export class LoginComponent {
  isLogin: boolean = true;
  nome = '';
  email = '';
  senha = '';
  erro = '';
  carregando = false;

  constructor(private api: ApiService, private router: Router) {}

  enviar() {
    this.erro = '';
    this.carregando = true;
    const requisicao = this.isLogin
      ? this.api.login(this.email, this.senha)
      : this.api.cadastrarUsuario({ nome: this.nome, email: this.email, senha: this.senha, perfil: 'USER' });
    requisicao.subscribe({
      next: usuario => {
        localStorage.setItem('acervo-usuario', JSON.stringify(usuario));
        this.carregando = false;
        void this.router.navigate(['/home']);
      },
      error: () => {
        this.erro = this.isLogin ? 'E-mail ou senha inválidos.' : 'Não foi possível criar a conta.';
        this.carregando = false;
      },
    });
  }
}
