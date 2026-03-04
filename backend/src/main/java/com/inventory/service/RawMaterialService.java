package com.inventory.service;

import com.inventory.domain.entity.RawMaterial;
import com.inventory.domain.repository.RawMaterialRepository;
import com.inventory.dto.RawMaterialDTO;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.NotFoundException;

import java.util.List;
import java.util.stream.Collectors;

@ApplicationScoped
public class RawMaterialService {

    @Inject RawMaterialRepository repository;

    @Transactional
    public List<RawMaterialDTO> listAll() {
        return repository.findAll().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public RawMaterialDTO findById(Long id) {
        return toDTO(getOrThrow(id));
    }

    @Transactional
    public RawMaterialDTO create(RawMaterialDTO dto) {
        RawMaterial rm = new RawMaterial();
        rm.name = dto.name;
        rm.stockQuantity = dto.stockQuantity;
        repository.persist(rm);
        return toDTO(rm);
    }

    @Transactional
    public RawMaterialDTO update(Long id, RawMaterialDTO dto) {
        RawMaterial rm = getOrThrow(id);
        rm.name = dto.name;
        rm.stockQuantity = dto.stockQuantity;
        return toDTO(rm);
    }

    @Transactional
    public void delete(Long id) {
        getOrThrow(id);
        repository.deleteById(id);
    }

    private RawMaterial getOrThrow(Long id) {
        return repository.findByIdOptional(id)
                .orElseThrow(() -> new NotFoundException("RawMaterial not found: " + id));
    }

    public RawMaterialDTO toDTO(RawMaterial rm) {
        RawMaterialDTO dto = new RawMaterialDTO();
        dto.id = rm.id;
        dto.name = rm.name;
        dto.stockQuantity = rm.stockQuantity;
        return dto;
    }
}
