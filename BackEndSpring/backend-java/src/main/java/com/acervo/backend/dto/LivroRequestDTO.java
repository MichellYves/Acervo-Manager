package com.acervo.backend.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.NotBlank;

public record LivroRequestDTO(
     @NotBlank(message = "O título é obrigatório")
    String titulo,

    @NotBlank(message = "O autor é obrigatório")
    String autor,
    
    @NotBlank(message = "Informe a editora do livro")
    String editora,
    
    @NotNull(message = "Informe o ano de publicação do livro")
    Integer anoPublicacao,
    
    @NotBlank(message = "O ISBN é obrigatório")
    String isbn,
    
    @NotBlank(message = "Informe a categoria do livro")
    String categoria,

    @NotNull(message = "A disponibilidade é obrigatória")
    Boolean disponivel
) {
    
}
