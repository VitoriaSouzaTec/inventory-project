package com.inventory.service;

import com.inventory.domain.entity.Product;
import com.inventory.domain.entity.ProductRawMaterial;
import com.inventory.domain.entity.RawMaterial;
import com.inventory.domain.repository.ProductRepository;
import com.inventory.domain.repository.RawMaterialRepository;
import com.inventory.dto.ProductionResultDTO;
import io.quarkus.test.InjectMock;
import io.quarkus.test.junit.QuarkusTest;
import jakarta.inject.Inject;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.when;

@QuarkusTest
class ProductionSimulationServiceTest {

    @InjectMock ProductRepository productRepository;
    @InjectMock RawMaterialRepository rawMaterialRepository;

    @Inject ProductionSimulationService service;

    private RawMaterial makeRM(Long id, String name, double stock) {
        RawMaterial rm = new RawMaterial();
        rm.id = id; rm.name = name;
        rm.stockQuantity = BigDecimal.valueOf(stock);
        return rm;
    }

    private Product makeProduct(Long id, String name, double value) {
        Product p = new Product();
        p.id = id; p.name = name;
        p.value = BigDecimal.valueOf(value);
        return p;
    }

    private ProductRawMaterial makePRM(Product p, RawMaterial rm, double qty) {
        ProductRawMaterial prm = new ProductRawMaterial();
        prm.product = p; prm.rawMaterial = rm;
        prm.requiredQty = BigDecimal.valueOf(qty);
        return prm;
    }

    @Test
    void shouldProduceMaxUnitsForSingleProduct() {
        RawMaterial steel = makeRM(1L, "Steel", 100);
        Product widget = makeProduct(1L, "Widget", 200);
        widget.rawMaterials = List.of(makePRM(widget, steel, 25));

        when(productRepository.findAllOrderByValueDesc()).thenReturn(List.of(widget));
        when(rawMaterialRepository.listAll()).thenReturn(List.of(steel));

        ProductionResultDTO result = service.simulate();

        assertEquals(1, result.items.size());
        assertEquals(0, result.items.get(0).quantity.compareTo(new BigDecimal("4")));
        assertEquals(0, result.totalValue.compareTo(new BigDecimal("800")));
    }

    @Test
    void shouldPrioritizeHigherValueProductWhenStockIsShared() {
        RawMaterial steel = makeRM(1L, "Steel", 100);

        Product expensive = makeProduct(1L, "Expensive", 500);
        expensive.rawMaterials = List.of(makePRM(expensive, steel, 30));

        Product cheap = makeProduct(2L, "Cheap", 50);
        cheap.rawMaterials = List.of(makePRM(cheap, steel, 20));

        // Expensive consumes 90 (3 units), leaving 10 → not enough for cheap (needs 20)
        when(productRepository.findAllOrderByValueDesc()).thenReturn(List.of(expensive, cheap));
        when(rawMaterialRepository.listAll()).thenReturn(List.of(steel));

        ProductionResultDTO result = service.simulate();

        assertEquals(1, result.items.size());
        assertEquals(1L, result.items.get(0).productId);
        assertEquals(0, result.items.get(0).quantity.compareTo(new BigDecimal("3")));
    }

    @Test
    void shouldReturnBothProductsWhenStockAllows() {
        RawMaterial steel   = makeRM(1L, "Steel", 200);
        RawMaterial plastic = makeRM(2L, "Plastic", 100);

        Product gadget = makeProduct(1L, "Gadget", 400);
        gadget.rawMaterials = List.of(makePRM(gadget, steel, 30));  // 6 units → 180 steel used

        Product widget = makeProduct(2L, "Widget", 100);
        widget.rawMaterials = List.of(makePRM(widget, plastic, 20)); // 5 units → 100 plastic used

        when(productRepository.findAllOrderByValueDesc()).thenReturn(List.of(gadget, widget));
        when(rawMaterialRepository.listAll()).thenReturn(List.of(steel, plastic));

        ProductionResultDTO result = service.simulate();

        assertEquals(2, result.items.size());
        // Total: 6*400 + 5*100 = 2400 + 500 = 2900
        assertEquals(0, result.totalValue.compareTo(new BigDecimal("2900")));
    }

    @Test
    void shouldReturnEmptyWhenNoStockAvailable() {
        RawMaterial steel = makeRM(1L, "Steel", 0);
        Product widget = makeProduct(1L, "Widget", 200);
        widget.rawMaterials = List.of(makePRM(widget, steel, 10));

        when(productRepository.findAllOrderByValueDesc()).thenReturn(List.of(widget));
        when(rawMaterialRepository.listAll()).thenReturn(List.of(steel));

        ProductionResultDTO result = service.simulate();

        assertTrue(result.items.isEmpty());
        assertEquals(BigDecimal.ZERO, result.totalValue);
    }

    @Test
    void shouldSkipProductsWithNoRawMaterials() {
        Product noIngredients = makeProduct(1L, "Ghost Product", 999);
        noIngredients.rawMaterials = List.of();

        when(productRepository.findAllOrderByValueDesc()).thenReturn(List.of(noIngredients));
        when(rawMaterialRepository.listAll()).thenReturn(List.of());

        ProductionResultDTO result = service.simulate();

        assertTrue(result.items.isEmpty());
    }
}
