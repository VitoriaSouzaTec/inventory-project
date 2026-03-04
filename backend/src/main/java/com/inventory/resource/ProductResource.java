package com.inventory.resource;

import com.inventory.dto.ProductDTO;
import com.inventory.dto.ProductRawMaterialDTO;
import com.inventory.service.ProductService;
import jakarta.inject.Inject;
import jakarta.validation.Valid;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

import java.util.List;

@Path("/api/products")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class ProductResource {

    @Inject ProductService service;

    @GET
    public List<ProductDTO> list() {
        return service.listAll();
    }

    @GET
    @Path("/{id}")
    public ProductDTO findById(@PathParam("id") Long id) {
        return service.findById(id);
    }

    @POST
    public Response create(@Valid ProductDTO dto) {
        return Response.status(201).entity(service.create(dto)).build();
    }

    @PUT
    @Path("/{id}")
    public ProductDTO update(@PathParam("id") Long id, @Valid ProductDTO dto) {
        return service.update(id, dto);
    }

    @DELETE
    @Path("/{id}")
    public Response delete(@PathParam("id") Long id) {
        service.delete(id);
        return Response.noContent().build();
    }

    @PUT
    @Path("/{id}/raw-materials")
    public ProductDTO updateRawMaterials(@PathParam("id") Long id, List<ProductRawMaterialDTO> items) {
        return service.updateRawMaterials(id, items);
    }
}
