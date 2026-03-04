package com.inventory.service;

import com.inventory.domain.entity.Product;
import com.inventory.domain.entity.ProductRawMaterial;
import com.inventory.domain.repository.ProductRepository;
import com.inventory.domain.repository.RawMaterialRepository;
import com.inventory.dto.ProductionItemDTO;
import com.inventory.dto.ProductionResultDTO;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@ApplicationScoped
public class ProductionSimulationService {

    @Inject ProductRepository productRepository;
    @Inject RawMaterialRepository rawMaterialRepository;

    /**
     * Simulates which products can be produced given the current raw material stock.
     *
     * Algorithm:
     *  1. Sort products by value DESC (higher value = higher priority)
     *  2. Copy stock into a mutable map
     *  3. For each product, find the maximum producible units
     *     (limited by the most restrictive raw material)
     *  4. Deduct consumed stock and record result
     */
    public ProductionResultDTO simulate() {
        // Step 1 — Products ordered by value descending
        List<Product> products = productRepository.findAllOrderByValueDesc();

        // Step 2 — Mutable stock snapshot
        Map<Long, BigDecimal> availableStock = new HashMap<>();
        rawMaterialRepository.listAll()
                .forEach(rm -> availableStock.put(rm.id, rm.stockQuantity));

        List<ProductionItemDTO> resultItems = new ArrayList<>();
        BigDecimal totalValue = BigDecimal.ZERO;

        // Step 3 — Greedily allocate stock to the highest-value products first
        for (Product product : products) {
            if (product.rawMaterials == null || product.rawMaterials.isEmpty()) continue;

            BigDecimal maxUnits = null;

            for (ProductRawMaterial prm : product.rawMaterials) {
                BigDecimal stock = availableStock.getOrDefault(prm.rawMaterial.id, BigDecimal.ZERO);
                if (prm.requiredQty.compareTo(BigDecimal.ZERO) <= 0) continue;

                // How many full units does this raw material allow?
                BigDecimal possibleUnits = stock.divide(prm.requiredQty, 0, RoundingMode.FLOOR);

                if (maxUnits == null || possibleUnits.compareTo(maxUnits) < 0) {
                    maxUnits = possibleUnits;
                }
            }

            if (maxUnits == null || maxUnits.compareTo(BigDecimal.ZERO) <= 0) continue;

            // Step 4 — Deduct consumed stock
            for (ProductRawMaterial prm : product.rawMaterials) {
                BigDecimal consumed = prm.requiredQty.multiply(maxUnits);
                availableStock.merge(prm.rawMaterial.id, consumed, BigDecimal::subtract);
            }

            BigDecimal subtotal = product.value.multiply(maxUnits);
            totalValue = totalValue.add(subtotal);

            ProductionItemDTO item = new ProductionItemDTO();
            item.productId = product.id;
            item.productName = product.name;
            item.quantity = maxUnits;
            item.unitValue = product.value;
            item.subtotal = subtotal;
            resultItems.add(item);
        }

        ProductionResultDTO result = new ProductionResultDTO();
        result.items = resultItems;
        result.totalValue = totalValue;
        return result;
    }
}
