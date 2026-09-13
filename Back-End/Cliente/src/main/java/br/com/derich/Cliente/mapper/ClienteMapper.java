package br.com.derich.Cliente.mapper;

import br.com.derich.Cliente.dto.ClientCreatedResponseDto;
import br.com.derich.Cliente.dto.ClienteRequestDTO;
import br.com.derich.Cliente.dto.ClienteResponseDTO;
import br.com.derich.Cliente.entity.Cliente;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface ClienteMapper {

    Cliente toEntity(ClienteRequestDTO dto);

    ClienteResponseDTO toResponseDto(Cliente cliente);

    ClientCreatedResponseDto toClientCreatedResponse(Cliente cliente, String token);
}
