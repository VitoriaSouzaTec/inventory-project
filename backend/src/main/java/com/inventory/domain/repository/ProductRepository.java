package com.inventory.domain.repository;

import com.inventory.domain.entity.Product;
import io.quarkus.hibernate.orm.panache.PanacheRepositoryBase;
import jakarta.enterprise.context.ApplicationScoped;

import java.util.List;

@ApplicationScoped
public class ProductRepository implements PanacheRepositoryBase<Product, Long> {

    public List<Product> findAllOrderByValueDesc() {
        return list("ORDER BY value DESC");
    }
}
