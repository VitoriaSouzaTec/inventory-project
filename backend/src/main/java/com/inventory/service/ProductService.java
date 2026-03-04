package com.inventory.service;

import com.inventory.domain.entity.Product;
import com.inventory.domain.entity.ProductRawMaterial;
import com.inventory.domain.entity.RawMaterial;
import com.inventory.domain.repository.ProductRepository;
import com.inventory.domain.repository.RawMaterialRepository;
import com.inventory.dto.ProductDTO;
import com.inventory.dto.ProductRawMaterialDTO;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.NotFoundException;

import java.util.List;
import java.util.stream.Collectors;

@ApplicationScoped
public class ProductService {

    @Inject ProductRepository productRepository;
    @Inject RawMaterialRepository rawMaterialRepository;

    @Transactional
    public List<ProductDTO> listAll() {
        return productRepository.findAll().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public ProductDTO findById(Long id) {
        Product product = productRepository.findByIdOptional(id)
                .orElseThrow(() -> new NotFoundException("Product not found: " + id));
        return toDTO(product);
    }

    @Transactional
    public ProductDTO create(ProductDTO dto) {
        Product product = new Product();
        product.name = dto.name;
        product.value = dto.value;
        productRepository.persist(product);
        if (dto.rawMaterials != null) {
            syncRawMaterials(product, dto.rawMaterials);
        }
        return toDTO(product);
    }

    @Transactional
    public ProductDTO update(Long id, ProductDTO dto) {
        Product product = productRepository.findByIdOptional(id)
                .orElseThrow(() -> new NotFoundException("Product not found: " + id));
        product.name = dto.name;
        product.value = dto.value;
        if (dto.rawMaterials != null) {
            syncRawMaterials(product, dto.rawMaterials);
        }
        return toDTO(product);
    }

    @Transactional
    public void delete(Long id) {
        productRepository.findByIdOptional(id)
                .orElseThrow(() -> new NotFoundException("Product not found: " + id));
        productRepository.deleteById(id);
    }

    @Transactional
    public ProductDTO updateRawMaterials(Long productId, List<ProductRawMaterialDTO> items) {
        Product product = productRepository.findByIdOptional(productId)
                .orElseThrow(() -> new NotFoundException("Product not found: " + productId));
        syncRawMaterials(product, items);
        return toDTO(product);
    }

    // ─── Helpers ────────────────────────────────────────────────────────────

    private void syncRawMaterials(Product product, List<ProductRawMaterialDTO> items) {
        if (items == null) items = List.of();

        // Create a map of what should exist (by raw material ID)
        java.util.Map<Long, java.math.BigDecimal> desiredState = items.stream()
                .collect(java.util.stream.Collectors.toMap(
                        i -> i.rawMaterialId,
                        i -> i.requiredQty,
                        (a, b) -> b // Keep last if duplicates
                ));

        // Remove items not in the desired state
        product.rawMaterials.removeIf(prm -> !desiredState.containsKey(prm.rawMaterial.id));

        // Create a map of current items (by raw material ID)
        java.util.Map<Long, ProductRawMaterial> currentMap = product.rawMaterials.stream()
                .collect(java.util.stream.Collectors.toMap(
                        prm -> prm.rawMaterial.id,
                        prm -> prm
                ));

        // Add or update items - use desiredState to ensure uniqueness
        desiredState.forEach((rmId, qty) -> {
            ProductRawMaterial existing = currentMap.get(rmId);
            if (existing != null) {
                existing.requiredQty = qty;
            } else {
                RawMaterial rm = rawMaterialRepository.findByIdOptional(rmId)
                        .orElseThrow(() -> new NotFoundException("RawMaterial not found: " + rmId));
                ProductRawMaterial prm = new ProductRawMaterial();
                prm.product = product;
                prm.rawMaterial = rm;
                prm.requiredQty = qty;
                product.rawMaterials.add(prm);
            }
        });
    }

    public ProductDTO toDTO(Product p) {
        if (p == null) return null;
        ProductDTO dto = new ProductDTO();
        dto.id = p.id;
        dto.name = p.name;
        dto.value = p.value;
        dto.rawMaterials = p.rawMaterials.stream()
                .map(prm -> {
                    ProductRawMaterialDTO d = new ProductRawMaterialDTO();
                    d.id = prm.id;
                    d.rawMaterialId = prm.rawMaterial.id;
                    d.rawMaterialName = prm.rawMaterial.name;
                    d.requiredQty = prm.requiredQty;
                    return d;
                }).collect(Collectors.toList());
        return dto;
    }
}
